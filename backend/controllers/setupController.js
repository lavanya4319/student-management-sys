const pool = require("../config/db");
const bcrypt = require("bcryptjs");

const createTables = async (req, res) => {
  try {
    const create = `
    -- Core users table
    CREATE TABLE IF NOT EXISTS users (
      id SERIAL PRIMARY KEY,
      full_name VARCHAR(255) NOT NULL,
      email VARCHAR(255) UNIQUE NOT NULL,
      password VARCHAR(255) NOT NULL,
      role VARCHAR(50) NOT NULL,
      created_at TIMESTAMP DEFAULT NOW()
    );

    -- Students reference a user row (optional)
    CREATE TABLE IF NOT EXISTS students (
      id SERIAL PRIMARY KEY,
      user_id INTEGER REFERENCES users(id) ON DELETE SET NULL,
      roll_no VARCHAR(50),
      class VARCHAR(100),
      section VARCHAR(50),
      department VARCHAR(100),
      year INTEGER,
      phone VARCHAR(50),
      created_at TIMESTAMP DEFAULT NOW()
    );

    CREATE TABLE IF NOT EXISTS teachers (
      id SERIAL PRIMARY KEY,
      user_id INTEGER REFERENCES users(id) ON DELETE SET NULL,
      subject VARCHAR(255),
      created_at TIMESTAMP DEFAULT NOW()
    );

    CREATE TABLE IF NOT EXISTS parents (
      id SERIAL PRIMARY KEY,
      user_id INTEGER REFERENCES users(id) ON DELETE SET NULL,
      phone VARCHAR(50),
      created_at TIMESTAMP DEFAULT NOW()
    );

    CREATE TABLE IF NOT EXISTS student_parent (
      student_id INTEGER REFERENCES students(id) ON DELETE CASCADE,
      parent_id INTEGER REFERENCES parents(id) ON DELETE CASCADE,
      PRIMARY KEY (student_id, parent_id)
    );

    CREATE TABLE IF NOT EXISTS subjects (
      id SERIAL PRIMARY KEY,
      name VARCHAR(255) NOT NULL
    );

    CREATE TABLE IF NOT EXISTS marks (
      id SERIAL PRIMARY KEY,
      student_id INTEGER REFERENCES students(id) ON DELETE CASCADE,
      subject_id INTEGER REFERENCES subjects(id),
      score NUMERIC,
      max_score NUMERIC,
      term VARCHAR(50),
      created_at TIMESTAMP DEFAULT NOW()
    );

    CREATE TABLE IF NOT EXISTS attendance (
      id SERIAL PRIMARY KEY,
      student_id INTEGER REFERENCES students(id) ON DELETE CASCADE,
      date DATE NOT NULL,
      status VARCHAR(20) NOT NULL,
      teacher_id INTEGER REFERENCES teachers(id),
      created_at TIMESTAMP DEFAULT NOW()
    );

    CREATE TABLE IF NOT EXISTS assignments (
      id SERIAL PRIMARY KEY,
      title VARCHAR(255) NOT NULL,
      description TEXT,
      teacher_id INTEGER REFERENCES teachers(id),
      subject_id INTEGER REFERENCES subjects(id),
      class_name VARCHAR(100),
      due_date DATE,
      created_at TIMESTAMP DEFAULT NOW()
    );
    ALTER TABLE assignments ADD COLUMN IF NOT EXISTS class_name VARCHAR(100);

    CREATE TABLE IF NOT EXISTS submissions (
      id SERIAL PRIMARY KEY,
      assignment_id INTEGER REFERENCES assignments(id) ON DELETE CASCADE,
      student_id INTEGER REFERENCES students(id) ON DELETE CASCADE,
      content TEXT,
      grade NUMERIC,
      feedback TEXT,
      created_at TIMESTAMP DEFAULT NOW()
    );

    CREATE TABLE IF NOT EXISTS notifications (
      id SERIAL PRIMARY KEY,
      title VARCHAR(255),
      message TEXT,
      target_role VARCHAR(50),
      target_user INTEGER,
      sender_role VARCHAR(50),
      sender_user INTEGER,
      created_at TIMESTAMP DEFAULT NOW()
    );

    CREATE TABLE IF NOT EXISTS reports (
      id SERIAL PRIMARY KEY,
      student_id INTEGER REFERENCES students(id),
      report_type VARCHAR(100),
      content TEXT,
      created_at TIMESTAMP DEFAULT NOW()
    );

    CREATE TABLE IF NOT EXISTS timetable (
      id SERIAL PRIMARY KEY,
      class VARCHAR(100),
      day VARCHAR(20),
      period INT,
      subject_id INTEGER REFERENCES subjects(id),
      teacher_id INTEGER REFERENCES teachers(id)
    );

    CREATE TABLE IF NOT EXISTS placements (
      id SERIAL PRIMARY KEY,
      company_name VARCHAR(255) NOT NULL,
      title VARCHAR(255) NOT NULL,
      status VARCHAR(50) NOT NULL,
      location VARCHAR(255),
      drive_date DATE,
      description TEXT,
      roles TEXT,
      stipend VARCHAR(100),
      eligibility TEXT,
      contact VARCHAR(255),
      created_at TIMESTAMP DEFAULT NOW()
    );

    CREATE TABLE IF NOT EXISTS fees (
      id SERIAL PRIMARY KEY,
      student_id INTEGER REFERENCES students(id) ON DELETE CASCADE,
      amount NUMERIC NOT NULL,
      status VARCHAR(50) NOT NULL,
      description VARCHAR(255),
      due_date DATE,
      paid_date DATE,
      created_at TIMESTAMP DEFAULT NOW()
    );

    CREATE TABLE IF NOT EXISTS results (
      id SERIAL PRIMARY KEY,
      student_id INTEGER REFERENCES students(id) ON DELETE CASCADE,
      exam_name VARCHAR(255) NOT NULL,
      subject_name VARCHAR(255),
      marks NUMERIC,
      max_marks NUMERIC,
      percentage NUMERIC,
      grade VARCHAR(10),
      created_at TIMESTAMP DEFAULT NOW()
    );
    `;

    await pool.query(create);
    await pool.query(`
      ALTER TABLE notifications
      ADD COLUMN IF NOT EXISTS sender_role VARCHAR(50),
      ADD COLUMN IF NOT EXISTS sender_user INTEGER
    `);

    await pool.query(`
      ALTER TABLE placements
      ADD COLUMN IF NOT EXISTS company_name VARCHAR(255),
      ADD COLUMN IF NOT EXISTS title VARCHAR(255),
      ADD COLUMN IF NOT EXISTS status VARCHAR(50),
      ADD COLUMN IF NOT EXISTS location VARCHAR(255),
      ADD COLUMN IF NOT EXISTS drive_date DATE,
      ADD COLUMN IF NOT EXISTS description TEXT,
      ADD COLUMN IF NOT EXISTS roles TEXT,
      ADD COLUMN IF NOT EXISTS stipend VARCHAR(100),
      ADD COLUMN IF NOT EXISTS eligibility TEXT,
      ADD COLUMN IF NOT EXISTS contact VARCHAR(255)
    `);

    // ensure attendance.note exists for teacher notes on attendance rows
    await pool.query(`ALTER TABLE attendance ADD COLUMN IF NOT EXISTS note TEXT`);

    res.json({ success: true, message: "Tables created or already exist" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: "Failed to create tables" });
  }
};

const seedData = async (req, res) => {
  try {
    // create some sample users and linked records
    const adminEmail = 'admin@school.test';
    const teacherEmail = 'teacher@school.test';
    const studentEmail = 'student@school.test';
    const parentEmail = 'parent@school.test';

    const hashed = bcrypt.hashSync('password', 8);

    // helper to upsert a user by email
    const upsertUser = async (full_name, email, role) => {
      const r = await pool.query('SELECT id FROM users WHERE email=$1', [email]);
      if (r.rows.length) return r.rows[0].id;
      const i = await pool.query('INSERT INTO users(full_name,email,password,role) VALUES($1,$2,$3,$4) RETURNING id', [full_name, email, hashed, role]);
      return i.rows[0].id;
    };

    const adminId = await upsertUser('Admin User', adminEmail, 'admin');
    const teacherUserId = await upsertUser('Ms. Parker', teacherEmail, 'teacher');
    const studentUserId = await upsertUser('John Doe', studentEmail, 'student');
    const parentUserId = await upsertUser('Mrs. Doe', parentEmail, 'parent');

    // create teacher and parent rows
    const teacherRow = await pool.query('SELECT id FROM teachers WHERE user_id=$1', [teacherUserId]);
    let teacherId;
    if (teacherRow.rows.length) teacherId = teacherRow.rows[0].id;
    else {
      const tr = await pool.query('INSERT INTO teachers(user_id,subject) VALUES($1,$2) RETURNING id', [teacherUserId, 'Mathematics']);
      teacherId = tr.rows[0].id;
    }

    const parentRow = await pool.query('SELECT id FROM parents WHERE user_id=$1', [parentUserId]);
    let parentId;
    if (parentRow.rows.length) parentId = parentRow.rows[0].id;
    else {
      const pr = await pool.query('INSERT INTO parents(user_id,phone) VALUES($1,$2) RETURNING id', [parentUserId, '555-0100']);
      parentId = pr.rows[0].id;
    }

    // create student row linked to user
    const studentRow = await pool.query('SELECT id FROM students WHERE user_id=$1', [studentUserId]);
    let studentId;
    if (studentRow.rows.length) studentId = studentRow.rows[0].id;
    else {
      const sr = await pool.query('INSERT INTO students(user_id,roll_number,section,department,year,phone) VALUES($1,$2,$3,$4,$5,$6) RETURNING id', [studentUserId,'R001','A','Science',2,'555-0111']);
      studentId = sr.rows[0].id;
    }

    // link student to parent
    await pool.query('INSERT INTO student_parent(student_id,parent_id) VALUES($1,$2) ON CONFLICT DO NOTHING', [studentId, parentId]);

    // subjects
    const subj = await pool.query("INSERT INTO subjects(name) VALUES('Mathematics') ON CONFLICT DO NOTHING RETURNING id");
    let subjectId;
    if (subj.rows.length) subjectId = subj.rows[0].id;
    else {
      const s2 = await pool.query("SELECT id FROM subjects WHERE name='Mathematics'");
      subjectId = s2.rows[0].id;
    }

    // marks
    await pool.query('INSERT INTO marks(student_id,subject_id,score,max_score,term) VALUES($1,$2,$3,$4,$5) ON CONFLICT DO NOTHING', [studentId, subjectId, 78, 100, 'Term 1']);

    // attendance
    await pool.query('INSERT INTO attendance(student_id,date,status,teacher_id) VALUES($1,$2,$3,$4) ON CONFLICT DO NOTHING', [studentId, new Date(), 'present', teacherId]);

    // assignment
    const asn = await pool.query('INSERT INTO assignments(title,description,teacher_id,subject_id,due_date) VALUES($1,$2,$3,$4,$5) RETURNING id', ['Intro to Algebra','Solve the worksheet',teacherId,subjectId,'2026-08-01']);
    const assignmentId = asn.rows[0].id;

    // submission
    await pool.query('INSERT INTO submissions(assignment_id,student_id,content,grade) VALUES($1,$2,$3,$4) ON CONFLICT DO NOTHING', [assignmentId, studentId, 'My answers', 85]);

    // notification
    await pool.query('INSERT INTO notifications(title,message,target_role) VALUES($1,$2,$3) ON CONFLICT DO NOTHING', ['Welcome','Welcome to the demo SMS','student']);

    // fees seed data for the demo student
    await pool.query(
      `INSERT INTO fees(student_id,amount,status,description,due_date,paid_date)
       VALUES
         ($1, 50000, 'paid', 'Tuition Fee - Term 1', '2026-06-30', '2026-06-25'),
         ($1, 5000, 'pending', 'Lab Fee - Term 2', '2026-08-15', NULL),
         ($1, 2000, 'overdue', 'Activity Fee - Term 2', '2026-07-30', NULL)
       ON CONFLICT DO NOTHING`,
      [studentId]
    );

    // ensure every student has at least one default pending fee record
    await pool.query(
      `INSERT INTO fees(student_id, amount, status, description, due_date)
       SELECT s.id, 3000, 'pending', 'Demo student fee', CURRENT_DATE + INTERVAL '14 days'
       FROM students s
       WHERE NOT EXISTS (
         SELECT 1 FROM fees f
         WHERE f.student_id = s.id AND f.description = 'Demo student fee'
       )`
    );

    // results seed data
    await pool.query(
      `INSERT INTO results(student_id,exam_name,subject_name,marks,max_marks,percentage,grade)
       VALUES
         ($1, 'Mid Term Exam', 'Mathematics', 85, 100, 85, 'A'),
         ($1, 'Mid Term Exam', 'Physics', 78, 100, 78, 'B+'),
         ($1, 'Mid Term Exam', 'Chemistry', 82, 100, 82, 'A'),
         ($1, 'Final Exam', 'Mathematics', 88, 100, 88, 'A'),
         ($1, 'Final Exam', 'Physics', 80, 100, 80, 'B+')
       ON CONFLICT DO NOTHING`,
      [studentId]
    );

    // placements seed data
    await pool.query(
      `INSERT INTO placements(company_name,title,status,location,drive_date,description,roles,stipend,eligibility,contact)
       VALUES
         ('Tech Nova', 'Campus Drive', 'upcoming', 'Mumbai', '2026-08-15', 'Join Tech Nova for a campus hiring drive targeting fresh graduates across engineering and management.', 'Software Engineer, Business Analyst', '6 LPA', 'B.E/B.Tech or MBA with 60%+', 'placements@technova.com'),
         ('GreenWorks', 'Summer Internship Drive', 'ongoing', 'Bengaluru', CURRENT_DATE, '12-week internship opportunities in product, design, and data for eligible students.', 'Product Intern, UX Intern, Data Analyst Intern', '20K / month', 'Current students in year 3 or 4', 'internships@greenworks.com'),
         ('FinEdge', 'Full-Time Hiring', 'completed', 'Hyderabad', '2026-06-05', 'FinEdge completed their recruitment cycle for finance analysts and software engineers.', 'Finance Analyst, Software Engineer', '8 LPA', 'Graduates with strong analytical skills', 'careers@finedge.com')
      ON CONFLICT DO NOTHING`
    );

    res.json({ success: true, message: 'Seed data created (or already existed)' });
  } catch (err) {
    console.error('Seed error:', err);
    res.status(500).json({ success: false, message: 'Failed to seed data', detail: err.message });
  }
};

const seedFees = async (req, res) => {
  try {
    await pool.query(
      `INSERT INTO fees(student_id, amount, status, description, due_date)
       SELECT s.id, 3000, 'pending', 'Demo student fee', CURRENT_DATE + INTERVAL '14 days'
       FROM students s
       WHERE NOT EXISTS (
         SELECT 1 FROM fees f
         WHERE f.student_id = s.id AND f.description = 'Demo student fee'
       )`
    );

    res.json({ success: true, message: 'Demo fees added for all students' });
  } catch (err) {
    console.error('Seed fees error:', err);
    res.status(500).json({ success: false, message: 'Failed to seed fees', detail: err.message });
  }
};

module.exports = {
  createTables,
  seedData,
  seedFees,
};
