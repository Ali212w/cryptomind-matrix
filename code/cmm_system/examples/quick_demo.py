#!/usr/bin/env python3
"""
CryptoMind Matrix (CMM) - مثال تشغيل سريع

مثال بسيط لاستخدام نظام CMM لاختبار سريع
"""

import sys
import os
import json
import asyncio
from datetime import datetime

# إضافة مسار المشروع
sys.path.append(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

from cmm_main import CMMSystem

def quick_test():
    """اختبار سريع للنظام"""
    print("🚀 بدء الاختبار السريع لنظام CryptoMind Matrix")
    print("=" * 50)
    
    # إنشاء النظام
    system = CMMSystem()
    system.start_system()
    
    try:
        # بيانات تجريبية
        test_data = "معلومات حساسة للمستخدم في الميتافيرس"
        test_context = {
            'user_id': 'quick_test_user',
            'session_type': 'metaverse',
            'security_level': 0.8
        }
        
        print("⏳ معالجة البيانات...")
        
        # تشغيل المعالجة (async)
        result = asyncio.run(system.process_data_flow(test_data, test_context))
        
        # عرض النتائج
        print("\n📊 نتائج المعالجة:")
        print("=" * 30)
        
        if result.get('status') == 'success':
            print("✅ تم المعالجة بنجاح!")
            print(f"🔍 نوع النمط: {result.get('data_pattern', {}).get('pattern_type', 'غير محدد')}")
            print(f"⚠️ مستوى التهديد: {result.get('threat_level', {}).get('threat_level', 'غير محدد')}")
            print(f"📝 نوع المحتوى: {result.get('content_type', {}).get('primary_type', 'غير محدد')}")
            print(f"🔐 التشفير: {result.get('encrypted_data', {}).get('metadata', {}).get('profile_used', 'غير محدد')}")
            print(f"🔍 الشذوذ: {result.get('anomalies', {}).get('anomaly_count', 0)} تم اكتشافه")
            print(f"✅ سلامة البيانات: {result.get('integrity_check', {}).get('integrity_status', 'غير محدد')}")
            print(f"⏱️ زمن المعالجة: {result.get('processing_time', 0):.3f} ثانية")
        else:
            print("❌ فشل في المعالجة")
            print(f"الخطأ: {result.get('error', 'غير محدد')}")
        
        # عرض حالة النظام
        print("\n📈 حالة النظام:")
        print("=" * 20)
        system_status = system.get_system_status()
        
        cores_status = system_status.get('cores_status', {})
        for core_name, core_info in cores_status.items():
            status = "✅ نشط" if core_info.get('initialized', False) else "❌ غير نشط"
            print(f"  {core_name}: {status}")
        
        metrics = system_status.get('metrics', {})
        print(f"\n📊 الإحصائيات:")
        print(f"  • إجمالي المعالجات: {metrics.get('total_processed', 0)}")
        print(f"  • التهديدات المكتشفة: {metrics.get('threats_detected', 0)}")
        print(f"  • البيانات المشفرة: {metrics.get('data_encrypted', 0)}")
        print(f"  • الشذوذ المُمنع: {metrics.get('anomalies_prevented', 0)}")
        
        # حفظ تقرير سريع
        quick_report = {
            'timestamp': datetime.now().isoformat(),
            'test_type': 'quick_test',
            'result': result,
            'system_status': system_status
        }
        
        with open('quick_test_report.json', 'w', encoding='utf-8') as f:
            json.dump(quick_report, f, indent=2, ensure_ascii=False)
        
        print("\n💾 تم حفظ التقرير: quick_test_report.json")
        
    except Exception as e:
        print(f"\n❌ خطأ: {str(e)}")
        
    finally:
        system.stop_system()
        print("\n🛑 تم إيقاف النظام")

def demo_individual_cores():
    """عرض توضيحي للنوى الفردية"""
    print("\n🎯 عرض توضيحي للنوى الفردية")
    print("=" * 40)
    
    system = CMMSystem()
    system.start_system()
    
    try:
        # 1. Intelligence Core
        print("\n🧠 اختبار Intelligence Core:")
        intelligence_core = system.intelligence_core
        
        # تحليل النمط
        pattern = intelligence_core.analyze_data_pattern("test data", {"security_level": 0.7})
        print(f"  نوع النمط: {pattern.get('pattern_type', 'unknown')}")
        
        # توقع التهديد
        threat = intelligence_core.predict_threat_level("suspicious activity", {})
        print(f"  مستوى التهديد: {threat.get('threat_level', 'unknown')}")
        
        # 2. Encryption Core
        print("\n🔐 اختبار Encryption Core:")
        encryption_core = system.encryption_core
        
        # التشفير المتكيف
        encrypted = encryption_core.adaptive_encrypt(
            "sensitive data",
            {"priority": "high"},
            {"primary_type": "text", "recommended_encryption": "HIGH"},
            {"threat_score": 0.6, "threat_level": "MEDIUM"}
        )
        print(f"  خوارزمية التشفير: {encrypted.get('metadata', {}).get('profile_used', 'unknown')}")
        
        # 3. Protection Core
        print("\n🛡️ اختبار Protection Core:")
        protection_core = system.protection_core
        
        # كشف الشذوذ
        anomalies = protection_core.detect_anomalies(
            {"ciphertext": b"test"},
            {"threat_score": 0.5},
            {"pattern_type": "normal"}
        )
        print(f"  الشذوذ المكتشف: {anomalies.get('anomaly_count', 0)}")
        
        # 4. Performance Core
        print("\n⚡ اختبار Performance Core:")
        performance_core = system.performance_core
        
        # توزيع الحمولة
        load_balance = performance_core.load_balance(
            [{"id": "task1", "weight": 1.0}],
            [0, 1, 2, 3]
        )
        print(f"  استراتيجية التوزيع: {load_balance.get('strategy_used', 'unknown')}")
        
        print("\n✅ اكتمل العرض التوضيحي للنوى!")
        
    except Exception as e:
        print(f"❌ خطأ في العرض التوضيحي: {str(e)}")
        
    finally:
        system.stop_system()

def main():
    """الدالة الرئيسية"""
    print("CryptoMind Matrix (CMM) - مثال التشغيل السريع")
    print("المطور: MiniMax Agent")
    print("=" * 50)
    
    while True:
        print("\nاختر العملية:")
        print("1. اختبار سريع شامل")
        print("2. عرض توضيحي للنوى الفردية")
        print("3. خروج")
        
        choice = input("\nاختيارك (1-3): ").strip()
        
        if choice == '1':
            quick_test()
        elif choice == '2':
            demo_individual_cores()
        elif choice == '3':
            print("👋 شكراً لاستخدام نظام CryptoMind Matrix!")
            break
        else:
            print("❌ اختيار غير صحيح. يرجى اختيار رقم من 1 إلى 3.")

if __name__ == "__main__":
    main()