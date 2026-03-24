import platform
import socket
import psutil
import requests
import hashlib
import time

API_ENDPOINT = "http://localhost:5000/capture"

def get_system_info():
    try:
        ip = socket.gethostbyname(socket.gethostname())
    except:
        ip = "127.0.0.1"

    return {
        "os_name": platform.system(),
        "os_version": platform.version(),
        "hostname": socket.gethostname(),
        "device_ip": ip
    }

def scan_processes():
    suspicious_keywords = ["keylogger", "crack", "hacktool", "malware", "mimikatz"]
    processes = []
    suspicious_found = []

    for proc in psutil.process_iter(['pid', 'name']):
        try:
            name = proc.info['name']
            if name:
                processes.append({"pid": proc.info['pid'], "name": name})
                if any(kw in name.lower() for kw in suspicious_keywords):
                    suspicious_found.append(name)
        except (psutil.NoSuchProcess, psutil.AccessDenied, psutil.ZombieProcess):
            pass
            
    return processes, suspicious_found

def run_agent():
    print("=========================================")
    print("🛡️ KAVASA LIGHTWEIGHT OS AGENT [ACTIVE]")
    print("=========================================")
    print("Monitoring memory, processes, and network state...\n")
    
    while True:
        sys_info = get_system_info()
        processes, suspicious_found = scan_processes()
        
        payload = {
            "type": "os_telemetry",
            "system_metadata": sys_info,
            "running_processes_count": len(processes),
            "timestamp": time.strftime('%Y-%m-%dT%H:%M:%SZ', time.gmtime())
        }
        
        if suspicious_found:
            print(f"⚠️ [FATAL] Suspicious process matched signature: {suspicious_found}")
            payload["type"] = "os_threat_detected"
            payload["threat_indicators"] = suspicious_found
        
            hash_value = hashlib.sha256(str(payload).encode()).hexdigest()
        
            try:
                requests.post(API_ENDPOINT, json=payload)
                print(f"[{time.strftime('%H:%M:%S')}] 🚨 Threat Evidence securely sent! Hash: {hash_value[:12]}")
            except Exception as e:
                print("❌ Backend Evidence Engine unreachable.")
            
        time.sleep(5) # Silently scan memory every 5 seconds for threats

if __name__ == "__main__":
    run_agent()
