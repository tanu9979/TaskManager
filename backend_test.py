import requests
import sys
import json
from datetime import datetime, timezone, timedelta

class TaskManagerAPITester:
    def __init__(self, base_url="https://task-hub-943.preview.emergentagent.com"):
        self.base_url = base_url
        self.api_url = f"{base_url}/api"
        self.token = None
        self.user_id = None
        self.tests_run = 0
        self.tests_passed = 0
        self.test_results = []

    def log_test(self, name, success, details=""):
        """Log test result"""
        self.tests_run += 1
        if success:
            self.tests_passed += 1
            print(f"✅ {name}")
        else:
            print(f"❌ {name} - {details}")
        
        self.test_results.append({
            "test": name,
            "success": success,
            "details": details
        })

    def run_test(self, name, method, endpoint, expected_status, data=None, headers=None):
        """Run a single API test"""
        url = f"{self.api_url}/{endpoint}"
        test_headers = {'Content-Type': 'application/json'}
        
        if self.token:
            # Use custom header instead of Authorization header due to proxy stripping
            test_headers['X-Auth-Token'] = self.token
        
        if headers:
            test_headers.update(headers)

        try:
            if method == 'GET':
                response = requests.get(url, headers=test_headers, timeout=10)
            elif method == 'POST':
                response = requests.post(url, json=data, headers=test_headers, timeout=10)
            elif method == 'PUT':
                response = requests.put(url, json=data, headers=test_headers, timeout=10)
            elif method == 'DELETE':
                response = requests.delete(url, headers=test_headers, timeout=10)

            success = response.status_code == expected_status
            
            if success:
                self.log_test(name, True)
                try:
                    return True, response.json()
                except:
                    return True, {}
            else:
                self.log_test(name, False, f"Expected {expected_status}, got {response.status_code}: {response.text}")
                return False, {}

        except Exception as e:
            self.log_test(name, False, f"Request failed: {str(e)}")
            return False, {}

    def test_user_registration(self):
        """Test user registration"""
        timestamp = datetime.now().strftime('%H%M%S')
        test_data = {
            "email": f"test_user_{timestamp}@example.com",
            "password": "TestPass123!",
            "name": f"Test User {timestamp}"
        }
        
        success, response = self.run_test(
            "User Registration",
            "POST",
            "auth/register",
            200,
            data=test_data
        )
        
        if success and 'token' in response:
            self.token = response['token']
            self.user_id = response['user']['id']
            return True, test_data
        return False, test_data

    def test_user_login(self, user_data):
        """Test user login"""
        login_data = {
            "email": user_data["email"],
            "password": user_data["password"]
        }
        
        success, response = self.run_test(
            "User Login",
            "POST",
            "auth/login",
            200,
            data=login_data
        )
        
        if success and 'token' in response:
            self.token = response['token']
            return True
        return False

    def test_create_task(self):
        """Test task creation"""
        due_date = (datetime.now(timezone.utc) + timedelta(days=7)).isoformat()
        reminder_time = (datetime.now(timezone.utc) + timedelta(days=6)).isoformat()
        
        task_data = {
            "title": "Test Task",
            "description": "This is a test task",
            "priority": "high",
            "status": "pending",
            "due_date": due_date,
            "reminder_time": reminder_time
        }
        
        success, response = self.run_test(
            "Create Task",
            "POST",
            "tasks",
            200,
            data=task_data
        )
        
        return response.get('id') if success else None

    def test_get_tasks(self):
        """Test getting tasks"""
        success, response = self.run_test(
            "Get Tasks",
            "GET",
            "tasks",
            200
        )
        
        if success and isinstance(response, list):
            return True, len(response)
        return False, 0

    def test_update_task(self, task_id):
        """Test task update"""
        if not task_id:
            self.log_test("Update Task", False, "No task ID provided")
            return False
            
        update_data = {
            "title": "Updated Test Task",
            "status": "completed",
            "priority": "medium"
        }
        
        success, response = self.run_test(
            "Update Task",
            "PUT",
            f"tasks/{task_id}",
            200,
            data=update_data
        )
        
        return success

    def test_delete_task(self, task_id):
        """Test task deletion"""
        if not task_id:
            self.log_test("Delete Task", False, "No task ID provided")
            return False
            
        success, response = self.run_test(
            "Delete Task",
            "DELETE",
            f"tasks/{task_id}",
            200
        )
        
        return success

    def test_create_note(self):
        """Test note creation"""
        note_data = {
            "title": "Test Note",
            "content_html": "<p>This is a <strong>test note</strong> with <em>rich text</em>.</p>"
        }
        
        success, response = self.run_test(
            "Create Note",
            "POST",
            "notes",
            200,
            data=note_data
        )
        
        return response.get('id') if success else None

    def test_get_notes(self):
        """Test getting notes"""
        success, response = self.run_test(
            "Get Notes",
            "GET",
            "notes",
            200
        )
        
        if success and isinstance(response, list):
            return True, len(response)
        return False, 0

    def test_update_note(self, note_id):
        """Test note update"""
        if not note_id:
            self.log_test("Update Note", False, "No note ID provided")
            return False
            
        update_data = {
            "title": "Updated Test Note",
            "content_html": "<p>This note has been <strong>updated</strong>!</p>"
        }
        
        success, response = self.run_test(
            "Update Note",
            "PUT",
            f"notes/{note_id}",
            200,
            data=update_data
        )
        
        return success

    def test_delete_note(self, note_id):
        """Test note deletion"""
        if not note_id:
            self.log_test("Delete Note", False, "No note ID provided")
            return False
            
        success, response = self.run_test(
            "Delete Note",
            "DELETE",
            f"notes/{note_id}",
            200
        )
        
        return success

    def test_upcoming_reminders(self):
        """Test upcoming reminders endpoint"""
        success, response = self.run_test(
            "Get Upcoming Reminders",
            "GET",
            "reminders/upcoming",
            200
        )
        
        return success

    def test_auth_required_endpoints(self):
        """Test that protected endpoints require authentication"""
        # Temporarily remove token
        original_token = self.token
        self.token = None
        
        # Test endpoints that should return 401
        endpoints = [
            ("tasks", "GET"),
            ("notes", "GET"),
            ("reminders/upcoming", "GET")
        ]
        
        auth_tests_passed = 0
        for endpoint, method in endpoints:
            success, _ = self.run_test(
                f"Auth Required - {endpoint}",
                method,
                endpoint,
                401
            )
            if success:
                auth_tests_passed += 1
        
        # Restore token
        self.token = original_token
        return auth_tests_passed == len(endpoints)

def main():
    print("🚀 Starting Task Manager API Tests...")
    print("=" * 50)
    
    tester = TaskManagerAPITester()
    
    # Test user registration and login
    reg_success, user_data = tester.test_user_registration()
    if not reg_success:
        print("❌ Registration failed, stopping tests")
        return 1
    
    login_success = tester.test_user_login(user_data)
    if not login_success:
        print("❌ Login failed, stopping tests")
        return 1
    
    # Test task operations
    task_id = tester.test_create_task()
    tester.test_get_tasks()
    tester.test_update_task(task_id)
    
    # Test note operations
    note_id = tester.test_create_note()
    tester.test_get_notes()
    tester.test_update_note(note_id)
    
    # Test reminders
    tester.test_upcoming_reminders()
    
    # Test authentication requirements
    tester.test_auth_required_endpoints()
    
    # Clean up - delete created items
    if task_id:
        tester.test_delete_task(task_id)
    if note_id:
        tester.test_delete_note(note_id)
    
    # Print results
    print("\n" + "=" * 50)
    print(f"📊 Tests completed: {tester.tests_passed}/{tester.tests_run} passed")
    
    if tester.tests_passed == tester.tests_run:
        print("🎉 All tests passed!")
        return 0
    else:
        print("⚠️  Some tests failed. Check the details above.")
        return 1

if __name__ == "__main__":
    sys.exit(main())