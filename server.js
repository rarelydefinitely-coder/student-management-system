const express = require('express');
const cors = require('cors');
const path = require('path');
const { findUserByUsername, createUser, getStudents, addStudent, deleteStudent } = require('./database');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

// ... (previous endpoints)

// Delete a student
app.delete('/api/students/:id', async (req, res) => {
    const studentId = req.params.id;
    const userId = req.query.userId;
    
    if (!userId) {
        return res.status(400).json({ error: 'UserId is required' });
    }

    try {
        await deleteStudent(userId, studentId);
        res.json({ success: true, message: 'تم حذف الطالب بنجاح' });
    } catch (err) {
        res.status(500).json({ error: 'خطأ في حذف الطالب' });
    }
});

// Register API
app.post('/api/register', async (req, res) => {
    const { username, password, fullName } = req.body;
    if (!username || !password || !fullName) {
        return res.status(400).json({ success: false, message: 'يرجى ملء جميع الحقول' });
    }

    try {
        const existingUser = await findUserByUsername(username);
        if (existingUser) {
            return res.status(400).json({ success: false, message: 'اسم المستخدم موجود بالفعل' });
        }
        
        // createUser ستقوم بإنشاء سجل المستخدم وقاعدة بياناته الخاصة تلقائياً
        const userId = await createUser(username, password, fullName);
        res.json({ success: true, userId, message: 'تم إنشاء الحساب وقاعدة البيانات بنجاح' });
    } catch (err) {
        console.error(err);
        res.status(500).json({ success: false, message: 'خطأ في الخادم أثناء التسجيل' });
    }
});

// Login API
app.post('/api/login', async (req, res) => {
    const { username, password } = req.body;
    try {
        const user = await findUserByUsername(username);
        if (user && user.password === password) {
            res.json({ 
                success: true, 
                user: { id: user.id, username: user.username, fullName: user.fullName } 
            });
        } else {
            res.status(401).json({ success: false, message: 'اسم المستخدم أو كلمة المرور غير صحيحة' });
        }
    } catch (err) {
        res.status(500).json({ success: false, message: 'خطأ في الخادم أثناء الدخول' });
    }
});

// Get students for a specific user (from their private database)
app.get('/api/students', async (req, res) => {
    const userId = req.query.userId;
    if (!userId) {
        return res.status(400).json({ error: 'UserId is required' });
    }
    try {
        const students = await getStudents(userId);
        res.json(students);
    } catch (err) {
        res.status(500).json({ error: 'خطأ في قراءة قاعدة بياناتك الخاصة' });
    }
});

// Add a new student (to user's private database)
app.post('/api/students', async (req, res) => {
    const { name, age, grade, userId } = req.body;
    if (!name || !age || !grade || !userId) {
        return res.status(400).json({ error: 'Please provide all fields' });
    }
    try {
        const newStudent = await addStudent(userId, name, age, grade);
        res.json(newStudent);
    } catch (err) {
        res.status(500).json({ error: 'خطأ في الكتابة في قاعدة بياناتك الخاصة' });
    }
});

app.listen(PORT, () => {
    console.log(`Server is running on http://localhost:${PORT}`);
});
