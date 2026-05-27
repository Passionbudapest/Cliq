import { createServer } from "node:http";
import { randomUUID } from "node:crypto";
import {
  db,
  hashPassword,
  initDatabase,
  mapCircleMemberRow,
  mapCircleMessageRow,
  mapCircleRow,
  mapEventRow,
  publicUser,
  verifyPassword,
} from "./database.js";

const port = Number(process.env.PORT ?? 4174);
const sessions = new Map();

initDatabase();

const server = createServer(async (request, response) => {
  try {
    setCorsHeaders(response);

    if (request.method === "OPTIONS") {
      response.writeHead(204);
      response.end();
      return;
    }

    const url = new URL(request.url ?? "/", `http://${request.headers.host}`);

    if (!url.pathname.startsWith("/api")) {
      sendJson(response, 404, { error: "Nem található." });
      return;
    }

    if (url.pathname === "/api/health" && request.method === "GET") {
      sendJson(response, 200, { ok: true });
      return;
    }

    if (url.pathname === "/api/auth/signup" && request.method === "POST") {
      await handleSignup(request, response);
      return;
    }

    if (url.pathname === "/api/auth/login" && request.method === "POST") {
      await handleLogin(request, response);
      return;
    }

    if (url.pathname === "/api/auth/me" && request.method === "GET") {
      const user = getUserFromRequest(request);
      sendJson(response, 200, { user });
      return;
    }

    if (url.pathname === "/api/profile" && request.method === "PATCH") {
      await handleUpdateProfile(request, response);
      return;
    }

    if (url.pathname === "/api/dashboard" && request.method === "GET") {
      handleGetDashboard(request, response);
      return;
    }

    if (url.pathname === "/api/events" && request.method === "GET") {
      const rows = db
        .prepare("SELECT * FROM events WHERE status = 'approved' ORDER BY date ASC, time ASC")
        .all();
      sendJson(response, 200, { events: rows.map(mapEventRow) });
      return;
    }

    if (url.pathname === "/api/events" && request.method === "POST") {
      await handleCreateEvent(request, response);
      return;
    }

    const joinEventMatch = url.pathname.match(/^\/api\/events\/(\d+)\/join$/);
    if (joinEventMatch && request.method === "POST") {
      await handleJoinEvent(request, response, Number(joinEventMatch[1]));
      return;
    }

    if (url.pathname === "/api/circles" && request.method === "GET") {
      handleGetCircles(response);
      return;
    }

    const circleMatch = url.pathname.match(/^\/api\/circles\/(\d+)$/);
    if (circleMatch && request.method === "GET") {
      handleGetCircleDetails(request, response, Number(circleMatch[1]));
      return;
    }

    const joinCircleMatch = url.pathname.match(/^\/api\/circles\/(\d+)\/join$/);
    if (joinCircleMatch && request.method === "POST") {
      await handleJoinCircle(request, response, Number(joinCircleMatch[1]));
      return;
    }

    const circleMessageMatch = url.pathname.match(/^\/api\/circles\/(\d+)\/messages$/);
    if (circleMessageMatch && request.method === "POST") {
      await handleSendCircleMessage(request, response, Number(circleMessageMatch[1]));
      return;
    }

    const circleAdminMatch = url.pathname.match(/^\/api\/circles\/(\d+)\/admins$/);
    if (circleAdminMatch && request.method === "POST") {
      await handleAddCircleAdmin(request, response, Number(circleAdminMatch[1]));
      return;
    }

    const circleCriteriaMatch = url.pathname.match(/^\/api\/circles\/(\d+)\/criteria$/);
    if (circleCriteriaMatch && request.method === "PATCH") {
      await handleUpdateCircleCriteria(request, response, Number(circleCriteriaMatch[1]));
      return;
    }

    const circleCoverMatch = url.pathname.match(/^\/api\/circles\/(\d+)\/cover$/);
    if (circleCoverMatch && request.method === "PATCH") {
      await handleUpdateCircleCover(request, response, Number(circleCoverMatch[1]));
      return;
    }

    const circleRemoveMemberMatch = url.pathname.match(/^\/api\/circles\/(\d+)\/members\/(\d+)\/remove$/);
    if (circleRemoveMemberMatch && request.method === "POST") {
      await handleRemoveCircleMember(
        request,
        response,
        Number(circleRemoveMemberMatch[1]),
        Number(circleRemoveMemberMatch[2]),
      );
      return;
    }

    const circleEventMatch = url.pathname.match(/^\/api\/circles\/(\d+)\/events$/);
    if (circleEventMatch && request.method === "POST") {
      await handleCreateCircleEvent(request, response, Number(circleEventMatch[1]));
      return;
    }

    if (url.pathname === "/api/admin/events/pending" && request.method === "GET") {
      const user = requireAdmin(request, response);
      if (!user) {
        return;
      }

      const rows = db
        .prepare("SELECT * FROM events WHERE status = 'pending' ORDER BY created_at ASC")
        .all();
      sendJson(response, 200, { events: rows.map(mapEventRow) });
      return;
    }

    const approveMatch = url.pathname.match(/^\/api\/admin\/events\/(\d+)\/approve$/);
    if (approveMatch && request.method === "POST") {
      const user = requireAdmin(request, response);
      if (!user) {
        return;
      }

      db.prepare(
        "UPDATE events SET status = 'approved', approved_at = CURRENT_TIMESTAMP, approved_by = ? WHERE id = ?",
      ).run(user.id, Number(approveMatch[1]));

      const row = db.prepare("SELECT * FROM events WHERE id = ?").get(Number(approveMatch[1]));
      sendJson(response, 200, { event: mapEventRow(row) });
      return;
    }

    sendJson(response, 404, { error: "Nem található." });
  } catch (error) {
    console.error(error);
    sendJson(response, 500, { error: "Váratlan szerverhiba történt." });
  }
});

server.listen(port, "127.0.0.1", () => {
  console.log(`Cliq API listening on http://127.0.0.1:${port}`);
});

async function handleSignup(request, response) {
  const body = await readJson(request);
  const name = normalizeText(body.name);
  const email = normalizeText(body.email).toLowerCase();
  const password = String(body.password ?? "");

  if (!name || !email || password.length < 6) {
    sendJson(response, 400, { error: "Név, email és legalább 6 karakteres jelszó szükséges." });
    return;
  }

  const existing = db.prepare("SELECT id FROM users WHERE email = ?").get(email);
  if (existing) {
    sendJson(response, 409, { error: "Ezzel az email címmel már van fiók." });
    return;
  }

  const id = randomUUID();
  db.prepare(
    "INSERT INTO users (id, name, email, password_hash, role, account_type) VALUES (?, ?, ?, ?, 'organizer', 'user')",
  ).run(id, name, email, hashPassword(password));

  const user = publicUser(db.prepare("SELECT * FROM users WHERE id = ?").get(id));
  const token = createSession(user.id);
  sendJson(response, 201, { token, user });
}

async function handleLogin(request, response) {
  const body = await readJson(request);
  const email = normalizeText(body.email).toLowerCase();
  const password = String(body.password ?? "");
  const row = db.prepare("SELECT * FROM users WHERE email = ?").get(email);

  if (!row || !verifyPassword(password, row.password_hash)) {
    sendJson(response, 401, { error: "Hibás email vagy jelszó." });
    return;
  }

  const user = publicUser(row);
  const token = createSession(user.id);
  sendJson(response, 200, { token, user });
}

async function handleCreateEvent(request, response) {
  const user = requireUser(request, response);
  if (!user) {
    return;
  }

  const body = await readJson(request);
  const title = normalizeText(body.title);
  const category = normalizeText(body.category);
  const date = normalizeText(body.date);
  const time = normalizeText(body.time);
  const location = normalizeText(body.location);
  const district = normalizeText(body.district);
  const description = normalizeText(body.description);
  const capacity = Number(body.capacity);
  const kind = body.kind === "Partnerprogram" ? "Partnerprogram" : "Magánprogram";
  const priceType = kind === "Partnerprogram" ? "Fizetős" : "Ingyenes";
  const priceLabel = kind === "Partnerprogram" ? "Partneri egyeztetés" : "Ingyenes";

  if (kind === "Partnerprogram" && user.role !== "admin" && user.accountType !== "partner") {
    sendJson(response, 403, { error: "Partnerprogramot csak partneri fiókkal lehet beküldeni." });
    return;
  }

  if (!title || !category || !date || !time || !location || !district || !description || !Number.isFinite(capacity)) {
    sendJson(response, 400, { error: "Minden kötelező mezőt tölts ki." });
    return;
  }

  if (capacity < 2 || capacity > 500) {
    sendJson(response, 400, { error: "A maximális létszám 2 és 500 fő között lehet." });
    return;
  }

  db.prepare(`
    INSERT INTO events (
      title, date, time, district, location, category, attendees, capacity,
      price_type, price_label, kind, organizer, organizer_email, description,
      image_url, tags, status, created_by
    )
    VALUES (?, ?, ?, ?, ?, ?, 0, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'pending', ?)
  `).run(
    title,
    date,
    time,
    district,
    location,
    category,
    capacity,
    priceType,
    priceLabel,
    kind,
    user.name,
    user.email,
    description,
    "https://images.unsplash.com/photo-1529156069898-49953e39b3ac?auto=format&fit=crop&w=1200&q=80",
    JSON.stringify([category.toLowerCase(), kind === "Partnerprogram" ? "partnerprogram" : "szervezői program"]),
    user.id,
  );

  const row = db.prepare("SELECT * FROM events WHERE id = last_insert_rowid()").get();
  sendJson(response, 201, { event: mapEventRow(row) });
}

async function handleUpdateProfile(request, response) {
  const user = requireUser(request, response);
  if (!user) {
    return;
  }

  sendJson(response, 403, { error: "A fiók típusát a Cliq kezeli, felhasználóként nem módosítható." });
}

function handleGetDashboard(request, response) {
  const user = requireUser(request, response);
  if (!user) {
    return;
  }

  const myPrograms = getMyProgramRows(user).map(mapEventRow);
  const pendingPrograms = getPendingProgramRows(user).map(mapEventRow);

  sendJson(response, 200, {
    user,
    myCircles: getMyCircleRows(user.id).map((row) => mapDashboardCircle(row, row.membership_role)),
    adminCircles: getAdminCircleRows(user).map((row) => mapDashboardCircle(row, row.membership_role)),
    joinedEvents: getJoinedEventRows(user.id).map(mapEventRow),
    myPrograms,
    pendingPrograms,
    recentMessages: getRecentDashboardMessages(user.id).map(mapDashboardMessage),
  });
}

async function handleJoinEvent(request, response, eventId) {
  const user = requireUser(request, response);
  if (!user) {
    return;
  }

  const event = db.prepare("SELECT * FROM events WHERE id = ? AND status = 'approved'").get(eventId);
  if (!event) {
    sendJson(response, 404, { error: "Nem található ilyen program." });
    return;
  }

  const existing = db
    .prepare("SELECT id FROM event_participants WHERE event_id = ? AND user_id = ?")
    .get(eventId, user.id);

  if (!existing) {
    if (event.attendees >= event.capacity) {
      sendJson(response, 409, { error: "Ez a program jelenleg betelt." });
      return;
    }

    db.prepare(`
      INSERT INTO event_participants (event_id, user_id, display_name)
      VALUES (?, ?, ?)
    `).run(eventId, user.id, user.name);

    db.prepare(`
      UPDATE events
      SET attendees = CASE WHEN attendees < capacity THEN attendees + 1 ELSE attendees END
      WHERE id = ?
    `).run(eventId);
  }

  const updatedEvent = db.prepare("SELECT * FROM events WHERE id = ?").get(eventId);
  sendJson(response, 200, {
    event: mapEventRow(updatedEvent),
    joinedEvents: getJoinedEventRows(user.id).map(mapEventRow),
  });
}

function handleGetCircles(response) {
  const rows = getCircleSummaryRows();
  sendJson(response, 200, { circles: rows.map(mapCircleRow) });
}

function handleGetCircleDetails(request, response, circleId) {
  const circle = getCircleSummaryRow(circleId);
  if (!circle) {
    sendJson(response, 404, { error: "Nem található ilyen kör." });
    return;
  }

  const user = getUserFromRequest(request);
  const members = db
    .prepare(
      "SELECT * FROM circle_members WHERE circle_id = ? ORDER BY CASE role WHEN 'owner' THEN 0 WHEN 'admin' THEN 1 ELSE 2 END, joined_at ASC",
    )
    .all(circleId);
  const messages = db
    .prepare("SELECT * FROM circle_messages WHERE circle_id = ? ORDER BY created_at ASC, id ASC")
    .all(circleId);
  const events = db
    .prepare("SELECT * FROM events WHERE circle_id = ? ORDER BY date ASC, time ASC")
    .all(circleId);
  const membership = user ? getCircleMembership(circleId, user.id) : null;

  sendJson(response, 200, {
    circle: mapCircleRow(circle),
    members: members.map(mapCircleMemberRow),
    messages: messages.map(mapCircleMessageRow),
    events: events.map(mapEventRow),
    currentUserRole: membership?.role ?? (user?.role === "admin" ? "site_admin" : null),
  });
}

async function handleJoinCircle(request, response, circleId) {
  const user = requireUser(request, response);
  if (!user) {
    return;
  }

  const circle = getCircleSummaryRow(circleId);
  if (!circle) {
    sendJson(response, 404, { error: "Nem található ilyen kör." });
    return;
  }

  const existingMembership = getCircleMembership(circleId, user.id);
  if (existingMembership) {
    handleGetCircleDetails(request, response, circleId);
    return;
  }

  if (circle.member_count >= circle.member_limit) {
    sendJson(response, 409, { error: "Ez a kör jelenleg elérte a maximális létszámot." });
    return;
  }

  const body = await readJson(request);
  const age = Number(body.age);
  const gender = normalizeText(body.gender || "Nem számít");

  if (!Number.isFinite(age) || age < 13 || age > 100) {
    sendJson(response, 400, { error: "Adj meg egy valós életkort a csatlakozáshoz." });
    return;
  }

  if (circle.min_age && age < circle.min_age) {
    sendJson(response, 403, { error: `Ehhez a körhöz legalább ${circle.min_age} évesnek kell lenni.` });
    return;
  }

  if (circle.max_age && age > circle.max_age) {
    sendJson(response, 403, { error: `Ehhez a körhöz legfeljebb ${circle.max_age} évesként lehet csatlakozni.` });
    return;
  }

  if (circle.gender_criteria !== "Bárki" && gender !== circle.gender_criteria) {
    sendJson(response, 403, { error: `Ehhez a körhöz jelenleg ez a nemi kritérium tartozik: ${circle.gender_criteria}.` });
    return;
  }

  db.prepare(
    "INSERT INTO circle_members (circle_id, user_id, display_name, role, age, gender) VALUES (?, ?, ?, 'member', ?, ?)",
  ).run(circleId, user.id, user.name, age, gender);

  handleGetCircleDetails(request, response, circleId);
}

async function handleSendCircleMessage(request, response, circleId) {
  const user = requireUser(request, response);
  if (!user) {
    return;
  }

  if (!isCircleMember(circleId, user)) {
    sendJson(response, 403, { error: "Üzenetet csak a kör tagjai küldhetnek." });
    return;
  }

  const body = await readJson(request);
  const message = normalizeText(body.message);
  if (!message || message.length > 800) {
    sendJson(response, 400, { error: "Írj egy 1 és 800 karakter közötti üzenetet." });
    return;
  }

  db.prepare("INSERT INTO circle_messages (circle_id, user_id, author_name, body) VALUES (?, ?, ?, ?)").run(
    circleId,
    user.id,
    user.name,
    message,
  );

  handleGetCircleDetails(request, response, circleId);
}

async function handleAddCircleAdmin(request, response, circleId) {
  const user = requireUser(request, response);
  if (!user) {
    return;
  }

  if (!isCircleAdmin(circleId, user)) {
    sendJson(response, 403, { error: "Admin hozzáadásához köradmin jogosultság szükséges." });
    return;
  }

  const body = await readJson(request);
  const email = normalizeText(body.email).toLowerCase();
  const targetUser = db.prepare("SELECT * FROM users WHERE email = ?").get(email);
  if (!targetUser) {
    sendJson(response, 404, { error: "Nem található felhasználó ezzel az email címmel." });
    return;
  }

  const existingMembership = getCircleMembership(circleId, targetUser.id);
  if (existingMembership) {
    db.prepare("UPDATE circle_members SET role = 'admin' WHERE circle_id = ? AND user_id = ?").run(
      circleId,
      targetUser.id,
    );
  } else {
    db.prepare(
      "INSERT INTO circle_members (circle_id, user_id, display_name, role, age, gender) VALUES (?, ?, ?, 'admin', NULL, 'Nem számít')",
    ).run(circleId, targetUser.id, targetUser.name);
  }

  handleGetCircleDetails(request, response, circleId);
}

async function handleUpdateCircleCriteria(request, response, circleId) {
  const user = requireUser(request, response);
  if (!user) {
    return;
  }

  if (!isCircleAdmin(circleId, user)) {
    sendJson(response, 403, { error: "A kör kritériumait csak köradmin módosíthatja." });
    return;
  }

  const circle = getCircleSummaryRow(circleId);
  if (!circle) {
    sendJson(response, 404, { error: "Nem található ilyen kör." });
    return;
  }

  const body = await readJson(request);
  const minAge = body.minAge === null || body.minAge === "" ? null : Number(body.minAge);
  const maxAge = body.maxAge === null || body.maxAge === "" ? null : Number(body.maxAge);
  const memberLimit = Number(body.memberLimit);
  const gender = normalizeText(body.gender || "Bárki");
  const allowedGenders = new Set(["Bárki", "Nő", "Férfi", "Nem számít"]);

  if (minAge !== null && (!Number.isFinite(minAge) || minAge < 13 || minAge > 100)) {
    sendJson(response, 400, { error: "A minimum életkor 13 és 100 között lehet." });
    return;
  }

  if (maxAge !== null && (!Number.isFinite(maxAge) || maxAge < 13 || maxAge > 100)) {
    sendJson(response, 400, { error: "A maximum életkor 13 és 100 között lehet." });
    return;
  }

  if (minAge !== null && maxAge !== null && minAge > maxAge) {
    sendJson(response, 400, { error: "A minimum életkor nem lehet nagyobb a maximumnál." });
    return;
  }

  if (!Number.isFinite(memberLimit) || memberLimit < circle.member_count || memberLimit > 500) {
    sendJson(response, 400, {
      error: `A létszámkorlát legalább ${circle.member_count}, legfeljebb 500 fő lehet.`,
    });
    return;
  }

  if (!allowedGenders.has(gender)) {
    sendJson(response, 400, { error: "Nem támogatott nemi kritérium." });
    return;
  }

  db.prepare(
    "UPDATE circles SET min_age = ?, max_age = ?, gender_criteria = ?, member_limit = ? WHERE id = ?",
  ).run(minAge, maxAge, gender, memberLimit, circleId);

  handleGetCircleDetails(request, response, circleId);
}

async function handleUpdateCircleCover(request, response, circleId) {
  const user = requireUser(request, response);
  if (!user) {
    return;
  }

  if (!isCircleAdmin(circleId, user)) {
    sendJson(response, 403, { error: "A kör borítóját csak köradmin módosíthatja." });
    return;
  }

  const circle = getCircleSummaryRow(circleId);
  if (!circle) {
    sendJson(response, 404, { error: "Nem található ilyen kör." });
    return;
  }

  const body = await readJson(request);
  const imageUrl = normalizeText(body.imageUrl);

  if (!isHttpUrl(imageUrl)) {
    sendJson(response, 400, { error: "Adj meg egy érvényes http vagy https kép URL-t." });
    return;
  }

  db.prepare("UPDATE circles SET image_url = ? WHERE id = ?").run(imageUrl, circleId);

  handleGetCircleDetails(request, response, circleId);
}

async function handleRemoveCircleMember(request, response, circleId, memberId) {
  const user = requireUser(request, response);
  if (!user) {
    return;
  }

  if (!isCircleAdmin(circleId, user)) {
    sendJson(response, 403, { error: "Tag eltávolításához köradmin jogosultság szükséges." });
    return;
  }

  const targetMember = db
    .prepare("SELECT * FROM circle_members WHERE id = ? AND circle_id = ?")
    .get(memberId, circleId);

  if (!targetMember) {
    sendJson(response, 404, { error: "Nem található ilyen körtag." });
    return;
  }

  if (targetMember.role === "owner") {
    sendJson(response, 403, { error: "A kör tulajdonosa nem távolítható el." });
    return;
  }

  const requesterMembership = getCircleMembership(circleId, user.id);
  const requesterIsOwner = requesterMembership?.role === "owner" || user.role === "admin";
  if (targetMember.role === "admin" && !requesterIsOwner) {
    sendJson(response, 403, { error: "Admin eltávolításához tulajdonosi jogosultság szükséges." });
    return;
  }

  if (targetMember.user_id === user.id) {
    sendJson(response, 403, { error: "Saját magadat nem tudod eltávolítani ebből a nézetből." });
    return;
  }

  db.prepare("DELETE FROM circle_members WHERE id = ? AND circle_id = ?").run(memberId, circleId);

  handleGetCircleDetails(request, response, circleId);
}

async function handleCreateCircleEvent(request, response, circleId) {
  const user = requireUser(request, response);
  if (!user) {
    return;
  }

  if (!isCircleAdmin(circleId, user)) {
    sendJson(response, 403, { error: "Programot csak a kör adminja hozhat létre." });
    return;
  }

  const circle = getCircleSummaryRow(circleId);
  if (!circle) {
    sendJson(response, 404, { error: "Nem található ilyen kör." });
    return;
  }

  const body = await readJson(request);
  const title = normalizeText(body.title);
  const date = normalizeText(body.date);
  const time = normalizeText(body.time);
  const location = normalizeText(body.location);
  const district = normalizeText(body.district || circle.district);
  const description = normalizeText(body.description);
  const capacity = Number(body.capacity);

  if (!title || !date || !time || !location || !description || !capacity) {
    sendJson(response, 400, { error: "A körprogram létrehozásához minden kötelező mezőt tölts ki." });
    return;
  }

  if (capacity < 2 || capacity > circle.member_limit) {
    sendJson(response, 400, {
      error: `A létszám 2 és ${circle.member_limit} fő között lehet ennél a körnél.`,
    });
    return;
  }

  db.prepare(`
    INSERT INTO events (
      title, date, time, district, location, category, attendees, capacity,
      price_type, price_label, kind, organizer, organizer_email, description,
      image_url, tags, status, created_by, approved_at, approved_by, circle_id
    )
    VALUES (?, ?, ?, ?, ?, ?, 0, ?, 'Ingyenes', 'Körprogram', 'Magánprogram', ?, ?, ?, ?, ?, 'approved', ?, CURRENT_TIMESTAMP, ?, ?)
  `).run(
    title,
    date,
    time,
    district,
    location,
    circle.category,
    capacity,
    circle.name,
    user.email,
    description,
    circle.image_url,
    JSON.stringify([circle.category.toLowerCase(), "körprogram", circle.name.toLowerCase()]),
    user.id,
    user.id,
    circleId,
  );

  const event = db.prepare("SELECT * FROM events WHERE id = last_insert_rowid()").get();
  sendJson(response, 201, { event: mapEventRow(event) });
}

function getCircleSummaryRows() {
  return db
    .prepare(
      `
      SELECT
        c.*,
        (SELECT COUNT(*) FROM circle_members cm WHERE cm.circle_id = c.id) AS member_count,
        (SELECT COUNT(*) FROM circle_members cm WHERE cm.circle_id = c.id AND cm.role IN ('owner', 'admin')) AS admin_count
      FROM circles c
      ORDER BY member_count DESC, c.created_at ASC
    `,
    )
    .all();
}

function getCircleSummaryRow(circleId) {
  return db
    .prepare(
      `
      SELECT
        c.*,
        (SELECT COUNT(*) FROM circle_members cm WHERE cm.circle_id = c.id) AS member_count,
        (SELECT COUNT(*) FROM circle_members cm WHERE cm.circle_id = c.id AND cm.role IN ('owner', 'admin')) AS admin_count
      FROM circles c
      WHERE c.id = ?
    `,
    )
    .get(circleId);
}

function getMyCircleRows(userId) {
  return db
    .prepare(
      `
      SELECT
        c.*,
        cm.role AS membership_role,
        (SELECT COUNT(*) FROM circle_members member_count WHERE member_count.circle_id = c.id) AS member_count,
        (SELECT COUNT(*) FROM circle_members admin_count WHERE admin_count.circle_id = c.id AND admin_count.role IN ('owner', 'admin')) AS admin_count
      FROM circle_members cm
      JOIN circles c ON c.id = cm.circle_id
      WHERE cm.user_id = ?
      ORDER BY CASE cm.role WHEN 'owner' THEN 0 WHEN 'admin' THEN 1 ELSE 2 END, c.created_at ASC
    `,
    )
    .all(userId);
}

function getAdminCircleRows(user) {
  if (user.role === "admin") {
    return getCircleSummaryRows().map((row) => ({ ...row, membership_role: "site_admin" }));
  }

  return db
    .prepare(
      `
      SELECT
        c.*,
        cm.role AS membership_role,
        (SELECT COUNT(*) FROM circle_members member_count WHERE member_count.circle_id = c.id) AS member_count,
        (SELECT COUNT(*) FROM circle_members admin_count WHERE admin_count.circle_id = c.id AND admin_count.role IN ('owner', 'admin')) AS admin_count
      FROM circle_members cm
      JOIN circles c ON c.id = cm.circle_id
      WHERE cm.user_id = ? AND cm.role IN ('owner', 'admin')
      ORDER BY c.created_at ASC
    `,
    )
    .all(user.id);
}

function getJoinedEventRows(userId) {
  return db
    .prepare(
      `
      SELECT e.*
      FROM event_participants ep
      JOIN events e ON e.id = ep.event_id
      WHERE ep.user_id = ?
      ORDER BY e.date ASC, e.time ASC
    `,
    )
    .all(userId);
}

function getMyProgramRows(user) {
  return db
    .prepare(
      `
      SELECT *
      FROM events
      WHERE created_by = ? OR organizer_email = ?
      ORDER BY created_at DESC, date ASC, time ASC
    `,
    )
    .all(user.id, user.email);
}

function getPendingProgramRows(user) {
  if (user.role === "admin") {
    return db.prepare("SELECT * FROM events WHERE status = 'pending' ORDER BY created_at ASC").all();
  }

  return db
    .prepare("SELECT * FROM events WHERE status = 'pending' AND created_by = ? ORDER BY created_at ASC")
    .all(user.id);
}

function getRecentDashboardMessages(userId) {
  return db
    .prepare(
      `
      SELECT cm.*, c.name AS circle_name
      FROM circle_messages cm
      JOIN circles c ON c.id = cm.circle_id
      JOIN circle_members member ON member.circle_id = cm.circle_id AND member.user_id = ?
      ORDER BY cm.created_at DESC, cm.id DESC
      LIMIT 8
    `,
    )
    .all(userId);
}

function mapDashboardCircle(row, role) {
  return {
    ...mapCircleRow(row),
    currentUserRole: role,
  };
}

function mapDashboardMessage(row) {
  return {
    ...mapCircleMessageRow(row),
    circleName: row.circle_name,
  };
}

function getCircleMembership(circleId, userId) {
  return db.prepare("SELECT * FROM circle_members WHERE circle_id = ? AND user_id = ?").get(circleId, userId);
}

function isCircleMember(circleId, user) {
  return user.role === "admin" || Boolean(getCircleMembership(circleId, user.id));
}

function isCircleAdmin(circleId, user) {
  if (user.role === "admin") {
    return true;
  }

  const membership = getCircleMembership(circleId, user.id);
  return membership?.role === "owner" || membership?.role === "admin";
}

function createSession(userId) {
  const token = randomUUID();
  sessions.set(token, userId);
  return token;
}

function getUserFromRequest(request) {
  const header = request.headers.authorization ?? "";
  const token = header.startsWith("Bearer ") ? header.slice("Bearer ".length) : "";
  const userId = sessions.get(token);

  if (!userId) {
    return null;
  }

  return publicUser(db.prepare("SELECT * FROM users WHERE id = ?").get(userId));
}

function requireUser(request, response) {
  const user = getUserFromRequest(request);
  if (!user) {
    sendJson(response, 401, { error: "A program létrehozásához be kell jelentkezned." });
    return null;
  }

  return user;
}

function requireAdmin(request, response) {
  const user = requireUser(request, response);
  if (!user) {
    return null;
  }

  if (user.role !== "admin") {
    sendJson(response, 403, { error: "Ehhez admin jogosultság szükséges." });
    return null;
  }

  return user;
}

async function readJson(request) {
  const chunks = [];
  for await (const chunk of request) {
    chunks.push(chunk);
  }

  const text = Buffer.concat(chunks).toString("utf8");
  return text ? JSON.parse(text) : {};
}

function normalizeText(value) {
  return String(value ?? "").trim();
}

function isHttpUrl(value) {
  try {
    const url = new URL(value);
    return url.protocol === "http:" || url.protocol === "https:";
  } catch {
    return false;
  }
}

function sendJson(response, status, payload) {
  response.writeHead(status, { "Content-Type": "application/json; charset=utf-8" });
  response.end(JSON.stringify(payload));
}

function setCorsHeaders(response) {
  response.setHeader("Access-Control-Allow-Origin", "http://127.0.0.1:5173");
  response.setHeader("Access-Control-Allow-Methods", "GET,POST,PATCH,OPTIONS");
  response.setHeader("Access-Control-Allow-Headers", "Content-Type,Authorization");
}
