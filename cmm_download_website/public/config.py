# CryptoMind Matrix (CMM) Configuration

# System Constants
SYSTEM_VERSION = "1.0.0"
SECURITY_THRESHOLD = 0.5
THREAT_THRESHOLD = 0.8
MAX_SECURITY_LEVEL = 1.0

# Intelligence Core Settings
INTELLIGENCE_SETTINGS = {
    'pattern_analysis_depth': 100,
    'threat_prediction_accuracy': 0.95,
    'content_classification_confidence': 0.92,
    'learning_rate': 0.01,
    'max_iterations': 1000
}

# Encryption Core Settings
ENCRYPTION_SETTINGS = {
    'default_algorithm': 'AES-256',
    'key_rotation_interval': 3600,  # seconds
    'real_time_encryption': True,
    'media_optimization': True,
    'advanced_crypto_enabled': True
}

# Protection Core Settings
PROTECTION_SETTINGS = {
    'anomaly_detection_sensitivity': 0.95,
    'attack_prevention_enabled': True,
    'integrity_verification_interval': 300,
    'self_healing_enabled': True,
    'response_adaptive_mode': True
}

# Performance Core Settings
PERFORMANCE_SETTINGS = {
    'load_balancing_enabled': True,
    'resource_optimization_interval': 60,
    'parallel_processing_threads': 4,
    'cache_size_mb': 512,
    'hardware_acceleration': False
}

# Content Type Classifications
CONTENT_TYPES = {
    'VIDEO_4K': {'encryption_level': 'MAX', 'priority': 'HIGH'},
    'VIDEO_HD': {'encryption_level': 'HIGH', 'priority': 'MEDIUM'},
    'VOICE_CALL': {'encryption_level': 'REAL_TIME', 'priority': 'HIGH'},
    'TEXT_MESSAGE': {'encryption_level': 'ADAPTIVE', 'priority': 'LOW'},
    'SENSITIVE_DATA': {'encryption_level': 'ADVANCED', 'priority': 'CRITICAL'}
}

# Security Policies
SECURITY_POLICIES = {
    'anomaly_threshold': 0.001,
    'threat_level_critical': 0.9,
    'threat_level_high': 0.7,
    'threat_level_medium': 0.5,
    'threat_level_low': 0.3
}

# Logging Configuration
LOGGING_CONFIG = {
    'level': 'INFO',
    'format': '%(asctime)s - %(name)s - %(levelname)s - %(message)s',
    'file': 'logs/cmm_system.log',
    'max_size_mb': 100,
    'backup_count': 5
}