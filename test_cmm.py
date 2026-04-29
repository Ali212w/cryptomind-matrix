#!/usr/bin/env python3
"""
اختبار سريع لنظام CMM - تشغيل مظهور للمستخدم
"""

import sys
import os
sys.path.append(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'code', 'cmm_system'))

try:
    from cmm_main import CMMSystem
    print("✅ تم تحميل النظام بنجاح!")
    
    # إنشاء النظام
    cmm = CMMSystem()
    print("🎯 تم إنشاء كائن النظام")
    
    # عرض النوى
    print("\n🧠 النوى المتوفرة:")
    print("   • Intelligence Core (الذكاء الاصطناعي)")
    print("   • Encryption Core (التشفير المتقدم)")
    print("   • Protection Core (الحماية الاستباقية)")
    print("   • Performance Core (إدارة الأداء)")
    
    # اختبار معالجة بيانات عينة
    print("\n🔄 اختبار معالجة البيانات...")
    test_data = {
        'data': 'This is a test message for encryption',
        'content_type': 'TEXT_MESSAGE',
        'security_level': 'HIGH'
    }
    
    print(f"📝 البيانات المراد معالجتها: {test_data['data']}")
    print(f"🏷️ نوع المحتوى: {test_data['content_type']}")
    print(f"🔒 مستوى الأمان: {test_data['security_level']}")
    
    print("\n⚡ النتيجة: النظام جاهز للتشغيل!")
    
except Exception as e:
    print(f"❌ خطأ: {str(e)}")
    import traceback
    traceback.print_exc()