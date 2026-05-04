// ========== FIREBASE SEED DATA ==========
// Script นี้ใช้สำหรับ seed ข้อมูลตัวอย่างไปยัง Firebase
// Run ใน Browser Console หลังจากเข้าสู่ระบบในฐานะ Developer

import { database, ref, set } from './firebase-init.js';

const sampleSystems = {
  1: { id:1, name:'เช็คชื่อนักเรียน', url:'https://nirandon-attendance-pro.base44.app/', teacherOnly:true, devOnly:false, wip:false },
  2: { id:2, name:'เกมให้ความรู้', url:'https://www.crazygames.com/th/t/educational', teacherOnly:false, devOnly:false, wip:false },
  3: { id:3, name:'สมัครเรียนออนไลน์', url:'https://gemini.google.com/share/be4f8e18f8ee', teacherOnly:false, devOnly:false, wip:false },
  4: { id:4, name:'ดูเกรดนักเรียน', url:'', teacherOnly:false, devOnly:false, wip:true },
};

const sampleNews = {
  1: { id:1, title:'เปิดรับสมัครนักเรียนใหม่ ปีการศึกษา 2569', tag:'ประชาสัมพันธ์', url:'https://www.facebook.com/share/1GGRokFKFc/', date:'28 เม.ย. 2569' },
  2: { id:2, title:'นักเรียนคว้ารางวัลแข่งขันวิทยาศาสตร์ระดับภาค', tag:'รางวัล', url:'https://www.facebook.com/share/1DhY5NTzHJ/', date:'15 เม.ย. 2569' },
  3: { id:3, title:'เปิดหลักสูตร IEP ภาษาอังกฤษเข้มข้น', tag:'กิจกรรม', url:'https://www.facebook.com/share/1DhY5NTzHJ/', date:'1 เม.ย. 2569' },
};

const sampleManagement = {
  1: { id:1, name:'ผู้รับใบอนุญาต', role:'ประสบการณ์ด้านการบริหารสถานศึกษา', icon:'👨‍🎓', img:'' },
  2: { id:2, name:'ผู้จัดการ', role:'เชี่ยวชาญด้านการบริหารและพัฒนาคุณภาพ', icon:'👩‍💼', img:'' },
  3: { id:3, name:'ผู้อำนวยการ', role:'พัฒนาหลักสูตรและการเรียนการสอน', icon:'👨‍💼', img:'' },
  4: { id:4, name:'รองผู้อำนวยการ', role:'ดูแลกิจการนักเรียนและกิจกรรม', icon:'👩‍🏫', img:'' },
};

const sampleStaff = {
  1: { id:1, name:'ฝ่ายวิชาการ', role:'กลุ่มสาระหลัก', icon:'👨‍🏫', img:'' },
  2: { id:2, name:'ฝ่ายกิจการนักเรียน', role:'กิจกรรมพัฒนาผู้เรียน', icon:'👩‍🏫', img:'' },
  3: { id:3, name:'ฝ่ายบริหารทั่วไป', role:'งานธุรการและการเงิน', icon:'👨‍💼', img:'' },
  4: { id:4, name:'ฝ่ายเทคโนโลยี', role:'ICT และสื่อการเรียนรู้', icon:'👩‍💻', img:'' },
  5: { id:5, name:'ฝ่ายศาสนา', role:'สอนอัลกุรอานและศาสนา', icon:'🕌', img:'' },
  6: { id:6, name:'ครูต่างชาติ', role:'ภาษาอังกฤษ-อาหรับ', icon:'🌍', img:'' },
};

const sampleStats = {
  years: '52+',
  students: '1,400+',
  teachers: '100+'
};

async function seedDatabase() {
  try {
    console.log('🌱 กำลังสร้างข้อมูลตัวอย่าง...');
    
    await set(ref(database, 'systems'), sampleSystems);
    console.log('✅ ข้อมูลระบบถูกสร้างเรียบร้อย');
    
    await set(ref(database, 'news'), sampleNews);
    console.log('✅ ข้อมูลข่าวสารถูกสร้างเรียบร้อย');
    
    await set(ref(database, 'management'), sampleManagement);
    console.log('✅ ข้อมูลผู้บริหารถูกสร้างเรียบร้อย');
    
    await set(ref(database, 'staff'), sampleStaff);
    console.log('✅ ข้อมูลบุคลากรถูกสร้างเรียบร้อย');
    
    await set(ref(database, 'stats'), sampleStats);
    console.log('✅ ข้อมูลสถิติถูกสร้างเรียบร้อย');
    
    console.log('🎉 ข้อมูลตัวอย่างถูกสร้างเสร็จสิ้น! หน้าเว็บจะรีเฟรชในไม่ช้า...');
    setTimeout(() => window.location.reload(), 2000);
  } catch (error) {
    console.error('❌ เกิดข้อผิดพลาด:', error);
  }
}

// Run seed
seedDatabase();
