#!/usr/bin/env python3
"""
إنشاء حزمة مضغوطة لنظام CMM
"""

import os
import tarfile
import zipfile
import shutil
from pathlib import Path

def create_package():
    """إنشاء حزمة مضغوطة للنظام"""
    
    # المسارات
    source_dir = "/workspace/code/cmm_system"
    guide_file = "/workspace/دليل_الاستخدام_السريع.md"
    output_dir = "/workspace"
    
    # التأكد من وجود الملفات
    if not os.path.exists(source_dir):
        print(f"❌ المجلد غير موجود: {source_dir}")
        return False
    
    if not os.path.exists(guide_file):
        print(f"❌ ملف الدليل غير موجود: {guide_file}")
        return False
    
    try:
        # إنشاء ملف tar.gz
        tar_path = os.path.join(output_dir, "CMM_System_Complete.tar.gz")
        with tarfile.open(tar_path, "w:gz") as tar:
            # إضافة مجلد النظام
            tar.add(source_dir, arcname="CMM_System")
            # إضافة ملف الدليل
            tar.add(guide_file, arcname="دليل_الاستخدام_السريع.md")
        
        print(f"✅ تم إنشاء الملف: {tar_path}")
        
        # إنشاء ملف zip أيضاً
        zip_path = os.path.join(output_dir, "CMM_System_Complete.zip")
        with zipfile.ZipFile(zip_path, 'w', zipfile.ZIP_DEFLATED) as zipf:
            # إضافة مجلد النظام
            for root, dirs, files in os.walk(source_dir):
                for file in files:
                    if not file.endswith('.pyc') and '__pycache__' not in root:
                        file_path = os.path.join(root, file)
                        arcname = os.path.relpath(file_path, "/workspace")
                        zipf.write(file_path, arcname)
            
            # إضافة ملف الدليل
            zipf.write(guide_file, "دليل_الاستخدام_السريع.md")
        
        print(f"✅ تم إنشاء الملف: {zip_path}")
        
        # فحص أحجام الملفات
        tar_size = os.path.getsize(tar_path) / (1024 * 1024)  # MB
        zip_size = os.path.getsize(zip_path) / (1024 * 1024)  # MB
        
        print(f"\n📊 معلومات الملفات:")
        print(f"   TAR.GZ: {tar_path}")
        print(f"   الحجم: {tar_size:.2f} MB")
        print(f"   ZIP: {zip_path}")
        print(f"   الحجم: {zip_size:.2f} MB")
        
        return True
        
    except Exception as e:
        print(f"❌ خطأ في إنشاء الحزمة: {str(e)}")
        return False

if __name__ == "__main__":
    print("🚀 بدء إنشاء حزمة نظام CMM...")
    success = create_package()
    if success:
        print("🎉 تم إنشاء الحزمة بنجاح!")
    else:
        print("❌ فشل في إنشاء الحزمة")