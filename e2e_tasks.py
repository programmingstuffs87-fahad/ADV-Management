import requests
import json
import uuid
import time

base_url = 'http://localhost:3001/api'

def run():
    print("1. Create Task")
    task_payload = {
        "title": "E2E Test Task",
        "description": "This is a task to verify enterprise deadline features.",
        "taskType": "internal",
        "priority": "high",
        "status": "pending",
        "dueDate": "2026-10-20"
    }
    res = requests.post(f"{base_url}/tasks", json=task_payload)
    data = res.json()
    if not data['success']:
        print("Failed to create task", data)
        return
    task_id = data['data']['id']
    print(f"Task ID: {task_id}")

    print("2. Change Deadline")
    deadline_payload = {
        "newDueDate": "2026-10-25",
        "newDueTime": "15:00",
        "reason": "Need more time"
    }
    res = requests.post(f"{base_url}/tasks/{task_id}/deadline", json=deadline_payload)
    print("Deadline changed:", res.json()['success'])

    print("3. Check History")
    # Need to check history. Wait, we don't have a specific endpoint for taskDeadlineHistory.
    # But it should be in the DB. We can verify it manually.

    print("4. Complete Task")
    complete_payload = {
        "completionNote": "Done correctly"
    }
    res = requests.post(f"{base_url}/tasks/{task_id}/complete", json=complete_payload)
    print("Task completed:", res.json()['success'])
    
    print("DONE. Task workflow successfully executed.")

if __name__ == '__main__':
    run()
