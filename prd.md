# Attendance Management System
Version: 1.0
Client: Class Teacher
Tech Stack:
- Next.js 15 (App Router)
- TypeScript
- TailwindCSS
- shadcn/ui
- MongoDB
- Mongoose
- xlsx (Excel Import)
- ExcelJS (Excel Export)

---

# Overview

A web-based Attendance Management System for teachers to replace manual Excel-based attendance tracking.

The goal is to make attendance recording, editing, reporting, and student management simple while preserving the workflow teachers already follow.

The system will be used by a single teacher (Admin only).

---

# Objectives

Replace manual attendance sheets.

Import student list from Excel.

Mark attendance quickly.

Allow attendance correction later.

Generate attendance reports.

Calculate attendance percentage automatically.

Export reports to Excel.

---

# Authentication

Single Admin Login.

No student login.

No multiple teachers.

---

# Modules

## 1. Dashboard

Display:

Total Students

Total Classes Conducted

Today's Classes

Overall Attendance %

Recent Attendance Sessions

Quick Actions

- Upload Student List
- Mark Attendance
- Reports

---

## 2. Student Management

### Features

View Students

Search Students

Edit Student

Delete Student

Import Students using Excel

### Excel Upload

Teacher uploads the attendance sheet in the existing college format.

System reads:

Name

Enrollment ID

Section

Theory/Lab

Enrollment ID acts as Unique ID.

Logic:

If Enrollment ID already exists

→ Update student details

Else

→ Create new student

Attendance history must never be deleted.

---

## 3. Attendance Session

Before marking attendance teacher selects

Section

Subject

Date

Topic Covered

Theory / Lab

Single Class / Double Class

Click Continue

Student list opens.

---

## 4. Mark Attendance

Show all students of selected Section.

Each student has

Present

Absent

Default = Present

Save Attendance

If Double Class

Attendance count = 2

Else

Attendance count = 1

---

## 5. Edit Attendance

Teacher can open any previous attendance session.

Update attendance.

Example

Absent → Present

Present → Absent

Reports update automatically.

Dashboard updates automatically.

Attendance percentage updates automatically.

No duplicate attendance sessions.

---

## 6. Reports

Filters

Student

Section

Subject

Theory/Lab

Date Range

Display

Total Classes

Present

Absent

Attendance %

Export to Excel

---

# Dashboard Calculations

Total Classes Conducted

Count of Attendance Sessions
(Double Class counts as 2)

Student Attendance

Present Count

Absent Count

Attendance %

Formula

Attendance %
=
Present Classes
/
Total Classes
×100

---

# Database

## Student

_id

name

enrollmentId

section

attendanceType

createdAt

updatedAt

---

## Attendance Session

_id

date

subject

topic

section

attendanceType

classType

createdAt

---

## Attendance

_id

studentId

sessionId

status

createdAt

---

# Business Rules

Enrollment ID must be unique.

Attendance can be edited.

Attendance history should remain intact.

Student deletion should not delete attendance history.

Double Class counts as two classes.

Dashboard updates automatically.

---

# UI Pages

/Login

/Dashboard

/Students

/Students/Import

/Attendance/New

/Attendance/[id]

/Reports

---

# UI Requirements

Clean

Minimal

Teacher Friendly

Desktop First

Fast

Large Buttons

Table Based Layout

No unnecessary animations.

---

# Non Functional

Responsive

MongoDB Transactions where required

Server Actions / Route Handlers

Optimistic UI

Proper Validation

Loading States

Toast Notifications

Error Handling

---
PDF Export

# Future Scope

<!-- Multiple Teachers

Semester Management

Holiday Calendar

PDF Export

Email Reports

Student Portal

Parent Portal *not required now* --> 
