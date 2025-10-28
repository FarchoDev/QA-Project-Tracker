import requests
import sys
import json
from datetime import datetime

class QAProjectTrackerTester:
    def __init__(self, base_url="https://mvp-monitor.preview.emergentagent.com"):
        self.base_url = base_url
        self.api_url = f"{base_url}/api"
        self.tests_run = 0
        self.tests_passed = 0
        self.created_projects = []
        self.created_mvps = []

    def run_test(self, name, method, endpoint, expected_status, data=None, params=None):
        """Run a single API test"""
        url = f"{self.api_url}/{endpoint}"
        headers = {'Content-Type': 'application/json'}

        self.tests_run += 1
        print(f"\n🔍 Testing {name}...")
        print(f"   URL: {url}")
        
        try:
            if method == 'GET':
                response = requests.get(url, headers=headers, params=params)
            elif method == 'POST':
                response = requests.post(url, json=data, headers=headers)
            elif method == 'PUT':
                response = requests.put(url, json=data, headers=headers)
            elif method == 'DELETE':
                response = requests.delete(url, headers=headers)

            success = response.status_code == expected_status
            if success:
                self.tests_passed += 1
                print(f"✅ Passed - Status: {response.status_code}")
                try:
                    response_data = response.json()
                    if method == 'GET' and isinstance(response_data, list):
                        print(f"   Response: {len(response_data)} items returned")
                    elif method in ['POST', 'PUT'] and 'id' in str(response_data):
                        print(f"   Response: Created/Updated item with ID")
                except:
                    print(f"   Response: {response.text[:100]}...")
            else:
                print(f"❌ Failed - Expected {expected_status}, got {response.status_code}")
                print(f"   Response: {response.text[:200]}...")

            return success, response.json() if response.text and response.status_code < 500 else {}

        except Exception as e:
            print(f"❌ Failed - Error: {str(e)}")
            return False, {}

    def test_dashboard_stats(self):
        """Test dashboard statistics endpoint"""
        success, response = self.run_test(
            "Dashboard Stats",
            "GET",
            "dashboard/stats",
            200
        )
        if success:
            required_fields = ['total_proyectos', 'proyectos_activos', 'total_mvps', 'mvps_en_progreso', 'avance_promedio']
            for field in required_fields:
                if field not in response:
                    print(f"❌ Missing field in dashboard stats: {field}")
                    return False
            print(f"   Stats: {response}")
        return success

    def test_create_proyecto(self):
        """Test creating a new project"""
        test_data = {
            "nombre": f"Test Project {datetime.now().strftime('%H%M%S')}",
            "responsable": "Test User",
            "estado": "En curso",
            "prioridad": "Alta"
        }
        
        success, response = self.run_test(
            "Create Project",
            "POST",
            "proyectos",
            200,
            data=test_data
        )
        
        if success and 'id' in response:
            self.created_projects.append(response['id'])
            return response['id']
        return None

    def test_get_proyectos(self):
        """Test getting all projects"""
        success, response = self.run_test(
            "Get All Projects",
            "GET",
            "proyectos",
            200
        )
        return success

    def test_get_proyecto_by_id(self, proyecto_id):
        """Test getting a specific project by ID"""
        success, response = self.run_test(
            "Get Project by ID",
            "GET",
            f"proyectos/{proyecto_id}",
            200
        )
        return success

    def test_update_proyecto(self, proyecto_id):
        """Test updating a project"""
        update_data = {
            "nombre": f"Updated Project {datetime.now().strftime('%H%M%S')}",
            "estado": "Finalizado"
        }
        
        success, response = self.run_test(
            "Update Project",
            "PUT",
            f"proyectos/{proyecto_id}",
            200,
            data=update_data
        )
        return success

    def test_create_mvp(self, proyecto_id):
        """Test creating a new MVP"""
        test_data = {
            "nombre": f"Test MVP {datetime.now().strftime('%H%M%S')}",
            "proyecto_id": proyecto_id,
            "estado": "En desarrollo",
            "en_produccion": False,
            "avance_porcentaje": 25.0
        }
        
        success, response = self.run_test(
            "Create MVP",
            "POST",
            "mvps",
            200,
            data=test_data
        )
        
        if success and 'id' in response:
            self.created_mvps.append(response['id'])
            return response['id']
        return None

    def test_get_mvps(self):
        """Test getting all MVPs"""
        success, response = self.run_test(
            "Get All MVPs",
            "GET",
            "mvps",
            200
        )
        return success

    def test_get_mvp_by_id(self, mvp_id):
        """Test getting a specific MVP by ID"""
        success, response = self.run_test(
            "Get MVP by ID",
            "GET",
            f"mvps/{mvp_id}",
            200
        )
        return success

    def test_update_mvp(self, mvp_id):
        """Test updating an MVP"""
        update_data = {
            "avance_porcentaje": 75.0,
            "estado": "En revisión"
        }
        
        success, response = self.run_test(
            "Update MVP",
            "PUT",
            f"mvps/{mvp_id}",
            200,
            data=update_data
        )
        return success

    def test_delete_mvp(self, mvp_id):
        """Test deleting an MVP"""
        success, response = self.run_test(
            "Delete MVP",
            "DELETE",
            f"mvps/{mvp_id}",
            200
        )
        if success:
            self.created_mvps.remove(mvp_id)
        return success

    def test_delete_proyecto(self, proyecto_id):
        """Test deleting a project"""
        success, response = self.run_test(
            "Delete Project",
            "DELETE",
            f"proyectos/{proyecto_id}",
            200
        )
        if success:
            self.created_projects.remove(proyecto_id)
        return success

    def cleanup(self):
        """Clean up created test data"""
        print("\n🧹 Cleaning up test data...")
        
        # Delete created MVPs first (due to foreign key relationship)
        for mvp_id in self.created_mvps.copy():
            self.test_delete_mvp(mvp_id)
        
        # Delete created projects
        for proyecto_id in self.created_projects.copy():
            self.test_delete_proyecto(proyecto_id)

def main():
    print("🚀 Starting QA Project Tracker API Tests")
    print("=" * 50)
    
    tester = QAProjectTrackerTester()
    
    try:
        # Test dashboard stats
        tester.test_dashboard_stats()
        
        # Test project operations
        proyecto_id = tester.test_create_proyecto()
        if not proyecto_id:
            print("❌ Project creation failed, stopping tests")
            return 1
        
        tester.test_get_proyectos()
        tester.test_get_proyecto_by_id(proyecto_id)
        tester.test_update_proyecto(proyecto_id)
        
        # Test MVP operations
        mvp_id = tester.test_create_mvp(proyecto_id)
        if not mvp_id:
            print("❌ MVP creation failed, stopping MVP tests")
        else:
            tester.test_get_mvps()
            tester.test_get_mvp_by_id(mvp_id)
            tester.test_update_mvp(mvp_id)
        
        # Test dashboard stats again to see updated numbers
        print("\n📊 Testing dashboard stats after data creation...")
        tester.test_dashboard_stats()
        
    except Exception as e:
        print(f"❌ Test execution failed: {str(e)}")
        return 1
    
    finally:
        # Cleanup
        tester.cleanup()
    
    # Print results
    print("\n" + "=" * 50)
    print(f"📊 Test Results: {tester.tests_passed}/{tester.tests_run} tests passed")
    
    if tester.tests_passed == tester.tests_run:
        print("🎉 All tests passed!")
        return 0
    else:
        print(f"⚠️  {tester.tests_run - tester.tests_passed} tests failed")
        return 1

if __name__ == "__main__":
    sys.exit(main())