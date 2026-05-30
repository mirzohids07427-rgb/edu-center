# Supabase O'rnatish Checklist

## ✅ Frontend Konfiguratsiya (TO'LIQDIR)

- [x] Supabase client configured (`/src/lib/supabase.ts`)
- [x] Environment variables in `.env`:
  - [x] `VITE_SUPABASE_URL` 
  - [x] `VITE_SUPABASE_ANON_KEY`
- [x] All pages using real Supabase client
- [x] Build successful: `npm run build`

## 🔧 SQL Jadvallari O'rnatish (KO'RSATMALAR)

### Step 1: SQL Kodini Nusxalang
```
1. SUPABASE_SQL_SETUP.sql faylini oching
2. Butun mazmunini nusxalab oling (Ctrl+A -> Ctrl+C)
```

### Step 2: Supabase'da Ijro Eching
```
1. supabase.com ga kiring
2. Proyektingizni tanlang
3. SQL Editor bo'limiga oching
4. Nusxalangan SQL kodini yollang
5. RUN tugmasini bosing
```

### Step 3: Tasdiqlang
```
1. Supabase Table Editor'da jadvallat ko'rinishi kerak:
   - users (5 ta satr)
   - students (3 ta satr)
   - attendance_and_payments (6 ta satr)
   - exam_results (3 ta satr)
   - lessons (2 ta satr)
   - lesson_records (3 ta satr)
   - lesson_tasks (2 ta satr)
   - settings (2 ta satr)
   - groups (2 ta satr)
```

## 🧪 Testing (BIRMA BU VAQTDA)

### Test 1: Login
```
Login: admin
Parol: admin
Natija: Admin dashboard ko'rinishi kerak
```

### Test 2: Admin Pages
```
URL: /admin/users
Natija: 5 ta foydalanuvchi ko'rinishi kerak

URL: /admin/students
Natija: 3 ta o'quvchi ko'rinishi kerak

URL: /admin/groups
Natija: 2 ta guruh ko'rinishi kerak
```

### Test 3: Teacher Login
```
Login: mubina
Parol: mubina
Natija: Teacher dashboard ko'rinishi kerak
```

### Test 4: Student Login
```
Login: Abdullayev_X
Parol: Abdullayev_X
Natija: Student dashboard ko'rinishi kerak
```

### Test 5: Parent Login
```
Login: Sardorr120
Parol: Sardorr120
Natija: Parent dashboard ko'rinishi kerak
```

## 📋 API Operatsiyalar (Xar bir role uchun)

### ADMIN API Calls
```typescript
// Barcha foydalanuvchilarni o'qish
const { data: users } = await supabase
  .from("users")
  .select("*")

// O'quvchi qo'shish
await supabase.from("students").insert({
  user_id: "...",
  guruh_nomi: "10-A"
})

// Dars qo'shish
await supabase.from("lessons").insert({
  fan_nomi: "Matematika",
  oqituvchi_id: "...",
  guruh_nomi: "10-A"
})
```

### TEACHER API Calls
```typescript
// O'z darslarni o'qish
const { data: lessons } = await supabase
  .from("lessons")
  .select("*")
  .eq("oqituvchi_id", userId)

// Davomat kiritish
await supabase.from("attendance_and_payments").insert({
  student_id: "...",
  sana: new Date().toISOString().split('T')[0],
  keldi_ketdi: true
})

// Imtihon natijasi kiritish
await supabase.from("exam_results").insert({
  student_id: "...",
  imtihon_nomi: "1-Chi Imtihon",
  ball: 85,
  max_ball: 100
})
```

### STUDENT API Calls
```typescript
// O'z darslarni o'qish
const { data: lessons } = await supabase
  .from("lessons")
  .select("*")
  .eq("guruh_nomi", userGuruh)

// O'z davomat ko'rish
const { data: attendance } = await supabase
  .from("attendance_and_payments")
  .select("*")
  .eq("student_id", studentId)

// O'z imtihon natijalari
const { data: results } = await supabase
  .from("exam_results")
  .select("*")
  .eq("student_id", studentId)
```

### PARENT API Calls
```typescript
// Farzandi haqida ma'lumot
const { data: child } = await supabase
  .from("students")
  .select("*")
  .eq("parent_id", parentId)
  .maybeSingle()

// Farzandining davomat
const { data: attendance } = await supabase
  .from("attendance_and_payments")
  .select("*")
  .eq("student_id", childId)
```

## 🔒 RLS Xavfsizlik

- [x] Barcha jadvallarda RLS yoqilgan
- [x] Anon roli siyosatlari (prototype)
- [x] Cascade delete funktsiyalari
- [x] Foreign key aloqalari

## 📦 Fayllar

- [x] `SUPABASE_SQL_SETUP.sql` - SQL kodi
- [x] `SUPABASE_SETUP_GUIDE.md` - To'liq o'rnatish qo'llanmasi  
- [x] `README_SUPABASE.txt` - Qisqa xulosa
- [x] `SUPABASE_CHECKLIST.md` - Bu fayl

## 🚀 Keyingi Qadamlar (Optional)

- [ ] Production uchun bcrypt parol xeshi qo'shish
- [ ] RLS siyosatlarini `authenticated` rol uchun qat'iylash
- [ ] Rate limiting qo'shish
- [ ] Error logging qo'shish
- [ ] Data validation qo'shish
- [ ] API middleware qo'shish

## 📞 Masalalar

### "VITE_SUPABASE_URL undefined"
**Yechim**: `.env` faylida to'g'ri yozilganligini tekshiring
```
VITE_SUPABASE_URL=https://czpyqabzjqswkxynuvwe.supabase.co
```

### "RLS policy prevents access"
**Yechim**: SQL'da anon roli siyosatlari bor ekanligini tekshiring
```sql
CREATE POLICY "Anon can select users" 
  ON users FOR SELECT TO anon USING (true);
```

### "Foreign key constraint violation"
**Yechim**: Parent jadvali avval o'qilgani tekshiring
```typescript
// Noto'g'ri
await supabase.from("students").insert({ parent_id: "..." })

// To'g'ri
const { data: parent } = await supabase
  .from("users")
  .select("id")
  .eq("id", parentId)
  .maybeSingle()
if (parent) {
  await supabase.from("students").insert({ parent_id: parentId })
}
```

## ✨ Vaqti Kelgan

Endi barcha SQL jadvallari Supabase'da yaratilishi kerak va frontend to'liq haqiqiy ma'lumotlardan foydalanmoqda!

**Muvaffaqiyalar!** 🎉
