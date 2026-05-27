import { randomBytes, randomUUID, scryptSync, timingSafeEqual } from "node:crypto";
import { existsSync, mkdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { DatabaseSync } from "node:sqlite";
import { seedCircles, seedEvents, seedUsers } from "./seedData.js";

const __dirname = dirname(fileURLToPath(import.meta.url));
const dataDir = join(__dirname, "data");
const dbPath = join(dataDir, "cliq.sqlite");

if (!existsSync(dataDir)) {
  mkdirSync(dataDir, { recursive: true });
}

export const db = new DatabaseSync(dbPath);

export function initDatabase() {
  db.exec(`
    CREATE TABLE IF NOT EXISTS users (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      email TEXT NOT NULL UNIQUE,
      password_hash TEXT NOT NULL,
      role TEXT NOT NULL DEFAULT 'organizer',
      account_type TEXT NOT NULL DEFAULT 'user',
      created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS events (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      title TEXT NOT NULL,
      date TEXT NOT NULL,
      time TEXT NOT NULL,
      district TEXT NOT NULL,
      location TEXT NOT NULL,
      category TEXT NOT NULL,
      attendees INTEGER NOT NULL DEFAULT 0,
      capacity INTEGER NOT NULL,
      price_type TEXT NOT NULL,
      price_label TEXT NOT NULL,
      kind TEXT NOT NULL,
      organizer TEXT NOT NULL,
      organizer_email TEXT,
      description TEXT NOT NULL,
      image_url TEXT NOT NULL,
      tags TEXT NOT NULL DEFAULT '[]',
      status TEXT NOT NULL DEFAULT 'pending',
      created_by TEXT,
      circle_id INTEGER,
      created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
      approved_at TEXT,
      approved_by TEXT,
      FOREIGN KEY(created_by) REFERENCES users(id),
      FOREIGN KEY(approved_by) REFERENCES users(id),
      FOREIGN KEY(circle_id) REFERENCES circles(id)
    );

    CREATE TABLE IF NOT EXISTS circles (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      description TEXT NOT NULL,
      category TEXT NOT NULL,
      district TEXT NOT NULL,
      accent TEXT NOT NULL,
      image_url TEXT NOT NULL,
      member_limit INTEGER NOT NULL,
      min_age INTEGER,
      max_age INTEGER,
      gender_criteria TEXT NOT NULL DEFAULT 'Bárki',
      created_by TEXT,
      created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY(created_by) REFERENCES users(id)
    );

    CREATE TABLE IF NOT EXISTS circle_members (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      circle_id INTEGER NOT NULL,
      user_id TEXT,
      display_name TEXT NOT NULL,
      role TEXT NOT NULL DEFAULT 'member',
      age INTEGER,
      gender TEXT,
      joined_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
      UNIQUE(circle_id, user_id),
      FOREIGN KEY(circle_id) REFERENCES circles(id),
      FOREIGN KEY(user_id) REFERENCES users(id)
    );

    CREATE TABLE IF NOT EXISTS circle_messages (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      circle_id INTEGER NOT NULL,
      user_id TEXT,
      author_name TEXT NOT NULL,
      body TEXT NOT NULL,
      created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY(circle_id) REFERENCES circles(id),
      FOREIGN KEY(user_id) REFERENCES users(id)
    );

    CREATE TABLE IF NOT EXISTS event_participants (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      event_id INTEGER NOT NULL,
      user_id TEXT NOT NULL,
      display_name TEXT NOT NULL,
      joined_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
      UNIQUE(event_id, user_id),
      FOREIGN KEY(event_id) REFERENCES events(id),
      FOREIGN KEY(user_id) REFERENCES users(id)
    );
  `);

  migrateUsersTable();
  migrateEventsTable();

  seedInitialUsers();
  seedInitialEvents();
  seedInitialCircles();
  seedInitialEventParticipants();
}

function migrateUsersTable() {
  const columns = db.prepare("PRAGMA table_info(users)").all();
  const hasAccountType = columns.some((column) => column.name === "account_type");

  if (!hasAccountType) {
    db.exec("ALTER TABLE users ADD COLUMN account_type TEXT NOT NULL DEFAULT 'user'");
    db.prepare("UPDATE users SET account_type = 'partner' WHERE role = 'admin' OR email = ?").run(
      "szervezo@cliq.hu",
    );
  }

  db.exec(`
    UPDATE users SET account_type = 'user' WHERE account_type = 'private';
    UPDATE users SET account_type = 'partner' WHERE account_type = 'organizer';
    UPDATE users SET account_type = 'partner', name = 'Demo Partner' WHERE email = 'szervezo@cliq.hu';
    UPDATE users SET account_type = 'partner' WHERE role = 'admin';
  `);
}

function migrateEventsTable() {
  const columns = db.prepare("PRAGMA table_info(events)").all();
  const hasCircleId = columns.some((column) => column.name === "circle_id");

  if (!hasCircleId) {
    db.exec("ALTER TABLE events ADD COLUMN circle_id INTEGER");
  }
}

function seedInitialUsers() {
  const count = db.prepare("SELECT COUNT(*) AS count FROM users").get().count;
  if (count > 0) {
    return;
  }

  const insertUser = db.prepare(`
    INSERT INTO users (id, name, email, password_hash, role, account_type)
    VALUES (?, ?, ?, ?, ?, ?)
  `);

  for (const user of seedUsers) {
    insertUser.run(
      randomUUID(),
      user.name,
      user.email,
      hashPassword(user.password),
      user.role,
      user.accountType,
    );
  }
}

function seedInitialCircles() {
  const count = db.prepare("SELECT COUNT(*) AS count FROM circles").get().count;
  if (count > 0) {
    return;
  }

  const organizer = db.prepare("SELECT id, name FROM users WHERE email = ?").get("szervezo@cliq.hu");
  const admin = db.prepare("SELECT id, name FROM users WHERE role = 'admin' LIMIT 1").get();
  const insertCircle = db.prepare(`
    INSERT INTO circles (
      name, description, category, district, accent, image_url, member_limit,
      min_age, max_age, gender_criteria, created_by
    )
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);
  const insertMember = db.prepare(`
    INSERT INTO circle_members (circle_id, user_id, display_name, role, age, gender)
    VALUES (?, ?, ?, ?, ?, ?)
  `);
  const insertMessage = db.prepare(`
    INSERT INTO circle_messages (circle_id, user_id, author_name, body)
    VALUES (?, ?, ?, ?)
  `);

  seedCircles.forEach((circle, circleIndex) => {
    insertCircle.run(
      circle.name,
      circle.description,
      circle.category,
      circle.district,
      circle.accent,
      circle.imageUrl,
      circle.memberLimit,
      circle.minAge,
      circle.maxAge,
      circle.genderCriteria,
      organizer?.id ?? admin?.id ?? null,
    );

    const circleId = db.prepare("SELECT last_insert_rowid() AS id").get().id;

    if (organizer) {
      insertMember.run(circleId, organizer.id, organizer.name, "owner", 31, "Nem számít");
    }

    if (admin && admin.id !== organizer?.id) {
      insertMember.run(circleId, admin.id, admin.name, "admin", 35, "Nem számít");
    }

    const seededRealMembers = (organizer ? 1 : 0) + (admin && admin.id !== organizer?.id ? 1 : 0);
    for (let index = 0; index < Math.max(0, circle.seedMembers - seededRealMembers); index += 1) {
      insertMember.run(
        circleId,
        null,
        `Körtag ${circleIndex + 1}.${index + 1}`,
        "member",
        circle.minAge ? circle.minAge + (index % 12) : 24 + (index % 14),
        index % 3 === 0 ? "Nő" : index % 3 === 1 ? "Férfi" : "Nem számít",
      );
    }

    circle.messages.forEach((message, index) => {
      insertMessage.run(
        circleId,
        index === 0 && organizer ? organizer.id : null,
        index === 0 && organizer ? organizer.name : `Körtag ${circleIndex + 1}.${index + 1}`,
        message,
      );
    });
  });
}

function seedInitialEvents() {
  const count = db.prepare("SELECT COUNT(*) AS count FROM events").get().count;
  if (count > 0) {
    return;
  }

  const admin = db.prepare("SELECT id FROM users WHERE role = 'admin' LIMIT 1").get();
  const insertEvent = db.prepare(`
    INSERT INTO events (
      title, date, time, district, location, category, attendees, capacity,
      price_type, price_label, kind, organizer, organizer_email, description,
      image_url, tags, status, approved_at, approved_by
    )
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'approved', CURRENT_TIMESTAMP, ?)
  `);

  for (const event of seedEvents) {
    insertEvent.run(
      event.title,
      event.date,
      event.time,
      event.district,
      event.location,
      event.category,
      event.attendees,
      event.capacity,
      event.priceType,
      event.priceLabel,
      event.kind,
      event.organizer,
      event.kind === "Partnerprogram" ? "partner@cliq.hu" : null,
      event.description,
      event.imageUrl,
      JSON.stringify(event.tags),
      admin?.id ?? null,
    );
  }
}

function seedInitialEventParticipants() {
  const count = db.prepare("SELECT COUNT(*) AS count FROM event_participants").get().count;
  if (count > 0) {
    return;
  }

  const organizer = db.prepare("SELECT id, name FROM users WHERE email = ?").get("szervezo@cliq.hu");
  const admin = db.prepare("SELECT id, name FROM users WHERE role = 'admin' LIMIT 1").get();
  const events = db
    .prepare("SELECT id FROM events WHERE status = 'approved' ORDER BY date ASC, time ASC LIMIT 4")
    .all();

  if (events.length === 0) {
    return;
  }

  const insertParticipant = db.prepare(`
    INSERT OR IGNORE INTO event_participants (event_id, user_id, display_name)
    VALUES (?, ?, ?)
  `);

  if (organizer) {
    for (const event of events.slice(0, 2)) {
      insertParticipant.run(event.id, organizer.id, organizer.name);
    }
  }

  if (admin) {
    for (const event of events.slice(2, 4)) {
      insertParticipant.run(event.id, admin.id, admin.name);
    }
  }
}

export function hashPassword(password) {
  const salt = randomBytes(16).toString("hex");
  const hash = scryptSync(password, salt, 64).toString("hex");
  return `${salt}:${hash}`;
}

export function verifyPassword(password, passwordHash) {
  const [salt, storedHash] = passwordHash.split(":");
  if (!salt || !storedHash) {
    return false;
  }

  const candidateHash = scryptSync(password, salt, 64);
  const storedBuffer = Buffer.from(storedHash, "hex");

  return storedBuffer.length === candidateHash.length && timingSafeEqual(storedBuffer, candidateHash);
}

export function mapEventRow(row) {
  return {
    id: row.id,
    title: row.title,
    date: row.date,
    time: row.time,
    district: row.district,
    location: row.location,
    category: row.category,
    attendees: row.attendees,
    capacity: row.capacity,
    priceType: row.price_type,
    priceLabel: row.price_label,
    kind: row.kind,
    organizer: row.organizer,
    organizerEmail: row.organizer_email,
    description: row.description,
    imageUrl: row.image_url,
    tags: JSON.parse(row.tags || "[]"),
    status: row.status,
    circleId: row.circle_id,
    createdBy: row.created_by,
    createdAt: row.created_at,
    approvedAt: row.approved_at,
    approvedBy: row.approved_by,
  };
}

export function mapCircleRow(row) {
  return {
    id: row.id,
    name: row.name,
    description: row.description,
    category: row.category,
    district: row.district,
    accent: row.accent,
    imageUrl: row.image_url,
    memberLimit: row.member_limit,
    memberCount: row.member_count ?? 0,
    adminCount: row.admin_count ?? 0,
    criteria: {
      minAge: row.min_age,
      maxAge: row.max_age,
      gender: row.gender_criteria,
    },
    createdBy: row.created_by,
    createdAt: row.created_at,
  };
}

export function mapCircleMemberRow(row) {
  return {
    id: row.id,
    circleId: row.circle_id,
    userId: row.user_id,
    displayName: row.display_name,
    role: row.role,
    age: row.age,
    gender: row.gender,
    joinedAt: row.joined_at,
  };
}

export function mapCircleMessageRow(row) {
  return {
    id: row.id,
    circleId: row.circle_id,
    userId: row.user_id,
    authorName: row.author_name,
    body: row.body,
    createdAt: row.created_at,
  };
}

export function publicUser(row) {
  if (!row) {
    return null;
  }

  return {
    id: row.id,
    name: row.name,
    email: row.email,
    role: row.role,
    accountType: normalizeAccountType(row.account_type),
  };
}

function normalizeAccountType(value) {
  if (value === "partner" || value === "organizer") {
    return "partner";
  }

  return "user";
}
