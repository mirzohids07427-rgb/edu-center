# Supabase Ulanish - To'liq O'rnatish Qo'llanmasi

## 📋 Umumiy Ma'lumot

Loyiha hozir quyidagi elementlar bilan **to'liq Supabase'ga ulantirilgan**:

✅ Supabase client (`/src/lib/supabase.ts`)  
✅ Environment variables (`.env`)  
✅ Barcha CRUD operatsiyalar  
✅ RLS xavfsizlik siyosatlari  
✅ Test foydalanuvchilari  

---

## 🔑 1. Environment Variables

`.env` faylida quyidagi o'zgaruvchilar mavjud:

```env
VITE_SUPABASE_URL=https://czpyqabzjqswkxynuvwe.supabase.co
VITE_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

Bu o'zgaruvchilar Vite orqali runtime'da yuklanadi:
```typescript
const supabaseUrl = import.meta.env.VITE_SUPABASE_URL
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY
```

---

## 🗄️ 2. SQL Jadvallari O'rnatish

### Variant 1: Tayyorlangan SQL Kodi (Tavsiya)

**Faylni oching**: `SUPABASE_SQL_SETUP.sql`

**O'rnatingiz**:
1. [Supabase.com](https://supabase.com) ga kiringi
2. Sizning proyektingizni tanlang
3. **SQL Editor** bo'limiga oching
4. `SUPABASE_SQL_SETUP.sql` faylining butun mazmunini nusxalab oling
5. SQL Editor'ga yollang va **RUN** tugmasini bosing

**Nima yaratiladi**:
- ✅ 9 ta jadval (users, students, attendance_and_payments, exam_results, lessons, lesson_records, lesson_tasks, settings, groups)
- ✅ Row Level Security (RLS) siyosatlari
- ✅ Foreign key aloqalar va cascade delete
- ✅ Indexlar tezligi uchun
- ✅ Test foydalanuvchilari (admin, teacher, student, parent)
- ✅ Test guruhlar (10-A, 11-B)
- ✅ Cascade delete funktsiyalari

### Variant 2: Manual O'rnatish

Agar yuqoridagi usul ishlamasa, quyidagi qadamlar bo'yicha bajaring:

```sql
-- Step 1: USERS jadvali
CREATE TABLE IF NOT EXISTS users (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  ism_familiya text NOT NULL,
  login text UNIQUE NOT NULL,
  password_hash text NOT NULL,
  role text NOT NULL CHECK (role IN ('admin', 'teacher', 'student', 'parent')),
  must_change_password boolean NOT NULL DEFAULT true,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE users ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anon can select users" ON users FOR SELECT TO anon USING (true);
CREATE POLICY "Anon can insert users" ON users FOR INSERT TO anon WITH CHECK (true);
CREATE POLICY "Anon can update users" ON users FOR UPDATE TO anon USING (true) WITH CHECK (true);
CREATE POLICY "Anon can delete users" ON users FOR DELETE TO anon USING (true);

-- Step 2: STUDENTS jadvali
CREATE TABLE IF NOT EXISTS students (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  parent_id uuid REFERENCES users(id) ON DELETE SET NULL,
  guruh_nomi text NOT NULL DEFAULT '',
  created_at timestamptz DEFAULT now(),
  CONSTRAINT students_user_id_guruh_nomi_unique UNIQUE (user_id, guruh_nomi)
);

ALTER TABLE students ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anon can select students" ON students FOR SELECT TO anon USING (true);
CREATE POLICY "Anon can insert students" ON students FOR INSERT TO anon WITH CHECK (true);
CREATE POLICY "Anon can update students" ON students FOR UPDATE TO anon USING (true) WITH CHECK (true);
CREATE POLICY "Anon can delete students" ON students FOR DELETE TO anon USING (true);

-- Qolgan jadvallari uchun ham xuddi shunday...
```

---

## 👥 3. Test Foydalanuvchilari

SQL o'rnatilgandan keyin bu foydalanuvchilar mavjud bo'ladi:

| Login | Parol | Rol | Ism-Familiya |
|-------|-------|-----|-------------|
| admin | admin | admin | Administrator |
| mubina | mubina | teacher | Shodiyeva Mubina |
| Sardorr120 | Sardorr120 | parent | Abdullayev Sardor |
| Abdullayev_X | Abdullayev_X | student | Abdullyev Xushnud |
| 1234 | 1234 | student | ffgbhn |

---

## 📱 4. Frontend Integratsiya

### 4.1 Supabase Client (`/src/lib/supabase.ts`)

```typescript
import { createClient } from "@supabase/supabase-js"

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL as string
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY as string

export const supabase = createClient(supabaseUrl, supabaseAnonKey)
```

Bu client barcha sahifalarda (`/src/context/AuthContext.tsx`, `/src/pages/*.tsx` va h.k.da) ishlatiladi.

### 4.2 Login Qilish

```typescript
import { supabase } from "@/lib/supabase"

const login = async (login: string, password: string) => {
  const { data: user, error } = await supabase
    .from("users")
    .select("id, ism_familiya, login, role, password_hash")
    .eq("login", login)
    .maybeSingle()

  if (!user || user.password_hash !== password) {
    return { error: "Login yoki parol noto'g'ri" }
  }
  
  return { user }
}
```

### 4.3 O'quvchilarni O'qish

```typescript
const { data: students, error } = await supabase
  .from("students")
  .select("id, ism_familiya:user(ism_familiya), guruh_nomi")
  .eq("role", "student")
```

### 4.4 Ma'lumot Qo'shish

```typescript
const { data, error } = await supabase
  .from("attendance_and_payments")
  .insert({
    student_id: "...",
    sana: "2026-05-29",
    keldi_ketdi: true,
    tolov_status: false
  })
```

### 4.5 Ma'lumot O'zgartirich

```typescript
const { data, error } = await supabase
  .from("exam_results")
  .update({
    ball: 85,
    max_ball: 100
  })
  .eq("id", examId)
```

### 4.6 Ma'lumot O'chirish

```typescript
const { error } = await supabase
  .from("groups")
  .delete()
  .eq("id", groupId)
```

---

## 🔒 5. Row Level Security (RLS)

Barcha jadvallarda RLS (Row Level Security) yoqilgan:

- `anon` roli: Hammasi o'qiy va yoza oladi (prototype uchun)
- `authenticated` roli: Faqat o'z ma'lumotlarini o'qiya oladi (kelasi uchun)

**Eslatma**: Production'da RLS siyosatlarini faqat `authenticated` roli uchun qat'iylagina sozlaashni tavsiya etamiz!

---

## 🚀 6. Ishlatilgan Sahifalar

Quyidagi sahifalarda haqiqiy Supabase ma'lumotlari ishlatiladi:

**Admin**:
- `/admin/users` - Foydalanuvchilar boshqaruvi
- `/admin/students` - O'quvchilar boshqaruvi
- `/admin/groups` - Guruhlar boshqaruvi
- `/admin/lessons` - Darslar boshqaruvi
- `/admin/contact-settings` - Aloqa sozlamalari

**O'qituvchi**:
- `/teacher/lessons` - O'z darslar
- `/teacher/attendance` - Davomat kiritish
- `/teacher/exams` - Imtihon natijalari
- `/teacher/tasks` - Guruh vazifalari

**O'quvchi**:
- `/student/lessons` - Darslar
- `/student/attendance` - O'z davomat
- `/student/results` - O'z imtihon natijalari

**Ota-ona**:
- `/parent/dashboard` - Farzandning ma'lumotlari

---

## 🛠️ 7. Debugging

### Supabase ma'lumotlarini tekshirish

```bash
# Browser Console'da
const { data } = await supabase.from("users").select()
console.log(data)
```

### RLS siyosatlarini tekshirish

1. Supabase Dashboard → Authentication → Users
2. Foydalanuvchi ma'lumotlarini ko'ring
3. RLS siyosatlarini SQL Editor'da tekshiring

### SQL sorashlarni debug qilish

```typescript
const { data, error, status, statusText } = await supabase
  .from("students")
  .select("*")

if (error) console.error("Xato:", error.message)
```

---

## ⚠️ 8. Muhim Eslatmalar

1. **Parollar**: Hozirgi tizimda parollar text sifatida saqlanadir. Production'da bcrypt ishlatish kerak!

2. **RLS**: `anon` rol uchun barcha qoidalar `true` ga o'rnatilgan. Production'da buni cheklash kerak!

3. **CORS**: Supabase avtomatik CORS ni handle qiladi

4. **Rate Limiting**: Supabase avtomatik rate limiting qo'llaydi

5. **Backups**: Supabase avtomatik backupni olib turadi

---

## 📞 9. Yana Savollar?

- [Supabase Docs](https://supabase.com/docs)
- [Supabase JavaScript Client](https://supabase.com/docs/reference/javascript/introduction)
- [RLS Politikalar](https://supabase.com/docs/guides/auth/row-level-security)

---

## ✅ O'rnatish Checklist

- [ ] SQL kodi Supabase'da ijro etildi
- [ ] `.env` faylida VITE_SUPABASE_URL qo'shildi
- [ ] `.env` faylida VITE_SUPABASE_ANON_KEY qo'shildi
- [ ] `npm run build` muvaffaqiyatli yakunlandi
- [ ] Admin/admin orqali login qilishni sinab ko'rdim
- [ ] Bosh sahifada ma'lumotlar ko'rinadi

**Tayyorsiz! Supabase bazasiga to'liq ulantirildi.** 🎉
