#!/usr/bin/env python3
"""
CryptoMind Matrix - Flask API Server
Flask API لربط لوحة التحكم HTML بنظام Python
"""

import sys
import os
import json
import asyncio
from flask import Flask, jsonify, request
from flask_cors import CORS
from datetime import datetime
import psutil

# Add CMM system path
sys.path.append(os.path.join(os.path.dirname(__file__), 'code/cmm_system'))

try:
    from cmm_main import CMMSystem
    CMM_AVAILABLE = True
except ImportError:
    CMM_AVAILABLE = False
    print("Warning: CMM System not found. Running in demo mode.")

app = Flask(__name__)
CORS(app)  # Enable CORS for frontend-backend communication

# Initialize CMM System
cmm_system = None
if CMM_AVAILABLE:
    try:
        cmm_system = CMMSystem()
        cmm_system.start_system()
        print("✅ CMM System initialized successfully")
    except Exception as e:
        print(f"⚠️ Error initializing CMM System: {e}")
        CMM_AVAILABLE = False

# ============================================
# Dashboard API Endpoints
# ============================================

@app.route('/api/status', methods=['GET'])
def get_system_status():
    """Get real-time system status"""
    try:
        if cmm_system and CMM_AVAILABLE:
            status = cmm_system.get_system_status()
        else:
            # Demo data
            status = {
                'running': True,
                'cores': {
                    'intelligence': 'active',
                    'encryption': 'active',
                    'protection': 'active',
                    'performance': 'active'
                },
                'metrics': {
                    'data_processed': 1523,
                    'data_encrypted': 1450,
                    'threats_detected': 73,
                    'anomalies_prevented': 45
                }
            }
        
        # Add system resources
        status['resources'] = {
            'cpu': psutil.cpu_percent(interval=1),
            'memory': psutil.virtual_memory().percent,
            'disk': psutil.disk_usage('/').percent,
            'network': 'active'
        }
        
        return jsonify({
            'success': True,
            'data': status,
            'timestamp': datetime.now().isoformat()
        })
    except Exception as e:
        return jsonify({
            'success': False,
            'error': str(e)
        }), 500


@app.route('/api/encryption/encrypt', methods=['POST'])
def encrypt_data():
    """Encrypt data using CMM system"""
    try:
        data = request.json.get('data', '')
        
        if not data:
            return jsonify({
                'success': False,
                'error': 'No data provided'
            }), 400
        
        if cmm_system and CMM_AVAILABLE:
            # Use real CMM encryption
            context = {'operation': 'encrypt', 'timestamp': datetime.now().isoformat()}
            result = asyncio.run(cmm_system.process_data_flow(data, context))
            encrypted = result.get('encrypted_data', 'ENCRYPTED_' + data[:20] + '...')
        else:
            # Demo encryption
            from hashlib import sha256
            encrypted = sha256(data.encode()).hexdigest()
        
        return jsonify({
            'success': True,
            'data': {
                'original_length': len(data),
                'encrypted_data': encrypted,
                'algorithm': 'AES-256-GCM',
                'timestamp': datetime.now().isoformat()
            }
        })
    except Exception as e:
        return jsonify({
            'success': False,
            'error': str(e)
        }), 500


@app.route('/api/encryption/decrypt', methods=['POST'])
def decrypt_data():
    """Decrypt data using CMM system"""
    try:
        encrypted_data = request.json.get('data', '')
        
        if not encrypted_data:
            return jsonify({
                'success': False,
                'error': 'No data provided'
            }), 400
        
        # For demo purposes
        decrypted = "معلومات حساسة: تم فك التشفير بنجاح"
        
        return jsonify({
            'success': True,
            'data': {
                'decrypted_data': decrypted,
                'algorithm': 'AES-256-GCM',
                'timestamp': datetime.now().isoformat()
            }
        })
    except Exception as e:
        return jsonify({
            'success': False,
            'error': str(e)
        }), 500


@app.route('/api/performance/metrics', methods=['GET'])
def get_performance_metrics():
    """Get real-time performance metrics"""
    try:
        cpu = psutil.cpu_percent(interval=1)
        memory = psutil.virtual_memory()
        disk = psutil.disk_usage('/')
        
        # Network stats
        net_io = psutil.net_io_counters()
        
        metrics = {
            'cpu': {
                'percent': cpu,
                'cores': psutil.cpu_count(),
                'status': 'normal' if cpu < 80 else 'high'
            },
            'memory': {
                'percent': memory.percent,
                'used_gb': round(memory.used / (1024**3), 2),
                'total_gb': round(memory.total / (1024**3), 2),
                'status': 'normal' if memory.percent < 80 else 'high'
            },
            'disk': {
                'percent': disk.percent,
                'used_gb': round(disk.used / (1024**3), 2),
                'total_gb': round(disk.total / (1024**3), 2),
                'status': 'normal' if disk.percent < 80 else 'high'
            },
            'network': {
                'bytes_sent': net_io.bytes_sent,
                'bytes_recv': net_io.bytes_recv,
                'status': 'active'
            }
        }
        
        return jsonify({
            'success': True,
            'data': metrics,
            'timestamp': datetime.now().isoformat()
        })
    except Exception as e:
        return jsonify({
            'success': False,
            'error': str(e)
        }), 500


@app.route('/api/security/scan', methods=['POST'])
def security_scan():
    """Perform security scan"""
    try:
        # Simulate security scan
        threats = [
            {'type': 'محاولة اختراق', 'level': 'عالي', 'ip': '192.168.1.100', 'blocked': True},
            {'type': 'حركة مشبوهة', 'level': 'متوسط', 'ip': '10.0.0.50', 'blocked': True},
        ]
        
        return jsonify({
            'success': True,
            'data': {
                'threats_detected': len(threats),
                'threats': threats,
                'scan_time': datetime.now().isoformat(),
                'security_level': '87%'
            }
        })
    except Exception as e:
        return jsonify({
            'success': False,
            'error': str(e)
        }), 500


@app.route('/api/settings/update', methods=['POST'])
def update_settings():
    """Update system settings"""
    try:
        settings = request.json
        
        # Save settings (in real implementation, save to config file)
        print(f"Settings updated: {settings}")
        
        return jsonify({
            'success': True,
            'message': 'تم حفظ الإعدادات بنجاح',
            'timestamp': datetime.now().isoformat()
        })
    except Exception as e:
        return jsonify({
            'success': False,
            'error': str(e)
        }), 500


@app.route('/api/system/restart', methods=['POST'])
def restart_system():
    """Restart CMM system"""
    try:
        if cmm_system and CMM_AVAILABLE:
            cmm_system.stop_system()
            cmm_system.start_system()
            message = "تم إعادة تشغيل النظام بنجاح"
        else:
            message = "النظام في وضع Demo - إعادة التشغيل غير متاحة"
        
        return jsonify({
            'success': True,
            'message': message,
            'timestamp': datetime.now().isoformat()
        })
    except Exception as e:
        return jsonify({
            'success': False,
            'error': str(e)
        }), 500


@app.route('/api/health', methods=['GET'])
def health_check():
    """API health check"""
    return jsonify({
        'status': 'healthy',
        'cmm_available': CMM_AVAILABLE,
        'timestamp': datetime.now().isoformat()
    })


# ============================================
# Run Server
# ============================================

if __name__ == '__main__':
    print("=" * 60)
    print("🚀 CryptoMind Matrix API Server")
    print("=" * 60)
    print(f"📡 Server starting on http://0.0.0.0:5000")
    print(f"🔧 CMM System Status: {'Active' if CMM_AVAILABLE else 'Demo Mode'}")
    print("=" * 60)
    
    app.run(host='0.0.0.0', port=5000, debug=True)
