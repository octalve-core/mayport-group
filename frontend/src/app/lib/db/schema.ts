import {
  boolean,
  index,
  integer,
  jsonb,
  pgTable,
  text,
  timestamp,
  uniqueIndex,
  uuid,
  varchar,
} from "drizzle-orm/pg-core";
const timestamps = {
  createdAt: timestamp("created_at", { withTimezone: true })
    .defaultNow()
    .notNull(),
  updatedAt: timestamp("updated_at", { withTimezone: true })
    .defaultNow()
    .notNull(),
};
export const users = pgTable(
  "users",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    email: varchar("email", { length: 320 }).notNull(),
    name: varchar("name", { length: 160 }).notNull(),
    passwordHash: text("password_hash").notNull(),
    role: varchar("role", { length: 40 }).notNull(),
    department: varchar("department", { length: 120 }),
    active: boolean("active").default(true).notNull(),
    mfaEnabled: boolean("mfa_enabled").default(false).notNull(),
    mfaSecretEncrypted: text("mfa_secret_encrypted"),
    lastLoginAt: timestamp("last_login_at", { withTimezone: true }),
    ...timestamps,
  },
  (table) => [
    uniqueIndex("users_email_unique").on(table.email),
    index("users_role_idx").on(table.role),
  ],
);
export const sessions = pgTable(
  "sessions",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    tokenHash: varchar("token_hash", { length: 128 }).notNull(),
    ipHash: varchar("ip_hash", { length: 128 }),
    userAgent: text("user_agent"),
    expiresAt: timestamp("expires_at", { withTimezone: true }).notNull(),
    revokedAt: timestamp("revoked_at", { withTimezone: true }),
    createdAt: timestamp("created_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
  },
  (table) => [
    uniqueIndex("sessions_token_unique").on(table.tokenHash),
    index("sessions_user_idx").on(table.userId),
    index("sessions_expiry_idx").on(table.expiresAt),
  ],
);
export const pages = pgTable(
  "pages",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    slug: varchar("slug", { length: 220 }).notNull(),
    title: varchar("title", { length: 220 }).notNull(),
    excerpt: text("excerpt"),
    status: varchar("status", { length: 20 }).default("draft").notNull(),
    content: jsonb("content").notNull(),
    seo: jsonb("seo"),
    authorId: uuid("author_id").references(() => users.id),
    approverId: uuid("approver_id").references(() => users.id),
    publishedAt: timestamp("published_at", { withTimezone: true }),
    ...timestamps,
  },
  (table) => [
    uniqueIndex("pages_slug_unique").on(table.slug),
    index("pages_status_idx").on(table.status),
  ],
);
export const mediaAssets = pgTable(
  "media_assets",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    key: varchar("key", { length: 500 }).notNull(),
    fileName: varchar("file_name", { length: 260 }).notNull(),
    mimeType: varchar("mime_type", { length: 120 }).notNull(),
    size: integer("size").notNull(),
    altText: varchar("alt_text", { length: 500 }),
    visibility: varchar("visibility", { length: 20 })
      .default("public")
      .notNull(),
    uploadedBy: uuid("uploaded_by").references(() => users.id),
    ...timestamps,
  },
  (table) => [
    uniqueIndex("media_key_unique").on(table.key),
    index("media_visibility_idx").on(table.visibility),
  ],
);
export const services = pgTable(
  "services",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    slug: varchar("slug", { length: 180 }).notNull(),
    title: varchar("title", { length: 220 }).notNull(),
    summary: text("summary").notNull(),
    content: jsonb("content").notNull(),
    status: varchar("status", { length: 20 }).default("draft").notNull(),
    sortOrder: integer("sort_order").default(0).notNull(),
    ...timestamps,
  },
  (table) => [
    uniqueIndex("services_slug_unique").on(table.slug),
    index("services_status_idx").on(table.status),
  ],
);
export const projects = pgTable(
  "projects",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    slug: varchar("slug", { length: 180 }).notNull(),
    title: varchar("title", { length: 220 }).notNull(),
    clientName: varchar("client_name", { length: 220 }),
    location: varchar("location", { length: 220 }),
    category: varchar("category", { length: 100 }).notNull(),
    status: varchar("status", { length: 30 }).default("draft").notNull(),
    summary: text("summary").notNull(),
    content: jsonb("content").notNull(),
    startedAt: timestamp("started_at", { withTimezone: true }),
    completedAt: timestamp("completed_at", { withTimezone: true }),
    ...timestamps,
  },
  (table) => [
    uniqueIndex("projects_slug_unique").on(table.slug),
    index("projects_status_idx").on(table.status),
    index("projects_category_idx").on(table.category),
  ],
);
export const newsPosts = pgTable(
  "news_posts",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    slug: varchar("slug", { length: 220 }).notNull(),
    title: varchar("title", { length: 260 }).notNull(),
    category: varchar("category", { length: 80 }).notNull(),
    excerpt: text("excerpt").notNull(),
    content: jsonb("content").notNull(),
    status: varchar("status", { length: 20 }).default("draft").notNull(),
    authorId: uuid("author_id").references(() => users.id),
    publishedAt: timestamp("published_at", { withTimezone: true }),
    ...timestamps,
  },
  (table) => [
    uniqueIndex("news_slug_unique").on(table.slug),
    index("news_status_idx").on(table.status),
    index("news_published_idx").on(table.publishedAt),
  ],
);
export const leadershipProfiles = pgTable(
  "leadership_profiles",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    slug: varchar("slug", { length: 180 }).notNull(),
    name: varchar("name", { length: 180 }).notNull(),
    role: varchar("role", { length: 220 }).notNull(),
    summary: text("summary").notNull(),
    biography: jsonb("biography").notNull(),
    imageId: uuid("image_id").references(() => mediaAssets.id),
    sortOrder: integer("sort_order").default(0).notNull(),
    active: boolean("active").default(true).notNull(),
    ...timestamps,
  },
  (table) => [
    uniqueIndex("leadership_slug_unique").on(table.slug),
    index("leadership_order_idx").on(table.sortOrder),
  ],
);
export const vacancies = pgTable(
  "vacancies",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    slug: varchar("slug", { length: 180 }).notNull(),
    title: varchar("title", { length: 220 }).notNull(),
    department: varchar("department", { length: 120 }).notNull(),
    location: varchar("location", { length: 160 }).notNull(),
    employmentType: varchar("employment_type", { length: 80 }).notNull(),
    description: jsonb("description").notNull(),
    status: varchar("status", { length: 20 }).default("draft").notNull(),
    closesAt: timestamp("closes_at", { withTimezone: true }),
    ...timestamps,
  },
  (table) => [
    uniqueIndex("vacancies_slug_unique").on(table.slug),
    index("vacancies_status_idx").on(table.status),
  ],
);
export const jobApplications = pgTable(
  "job_applications",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    vacancyId: uuid("vacancy_id")
      .notNull()
      .references(() => vacancies.id, { onDelete: "restrict" }),
    name: varchar("name", { length: 180 }).notNull(),
    email: varchar("email", { length: 320 }).notNull(),
    phone: varchar("phone", { length: 40 }),
    cvKey: varchar("cv_key", { length: 500 }).notNull(),
    coverLetter: text("cover_letter"),
    status: varchar("status", { length: 30 }).default("received").notNull(),
    assignedTo: uuid("assigned_to").references(() => users.id),
    consentAt: timestamp("consent_at", { withTimezone: true }).notNull(),
    retentionUntil: timestamp("retention_until", {
      withTimezone: true,
    }).notNull(),
    ...timestamps,
  },
  (table) => [
    index("applications_vacancy_idx").on(table.vacancyId),
    index("applications_status_idx").on(table.status),
  ],
);
export const enquiries = pgTable(
  "enquiries",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    reference: varchar("reference", { length: 40 }).notNull(),
    type: varchar("type", { length: 40 }).notNull(),
    name: varchar("name", { length: 160 }).notNull(),
    email: varchar("email", { length: 320 }).notNull(),
    phone: varchar("phone", { length: 40 }),
    organisation: varchar("organisation", { length: 180 }),
    message: text("message").notNull(),
    status: varchar("status", { length: 30 }).default("new").notNull(),
    assignedTo: uuid("assigned_to").references(() => users.id),
    sourceIpHash: varchar("source_ip_hash", { length: 128 }),
    consentAt: timestamp("consent_at", { withTimezone: true }).notNull(),
    ...timestamps,
  },
  (table) => [
    uniqueIndex("enquiries_reference_unique").on(table.reference),
    index("enquiries_status_idx").on(table.status),
    index("enquiries_created_idx").on(table.createdAt),
  ],
);
export const internalNotes = pgTable(
  "internal_notes",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    entityType: varchar("entity_type", { length: 50 }).notNull(),
    entityId: uuid("entity_id").notNull(),
    body: text("body").notNull(),
    authorId: uuid("author_id")
      .notNull()
      .references(() => users.id),
    createdAt: timestamp("created_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
  },
  (table) => [index("notes_entity_idx").on(table.entityType, table.entityId)],
);
export const staffDocuments = pgTable(
  "staff_documents",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    title: varchar("title", { length: 240 }).notNull(),
    category: varchar("category", { length: 100 }).notNull(),
    assetId: uuid("asset_id")
      .notNull()
      .references(() => mediaAssets.id),
    audience: jsonb("audience").notNull(),
    published: boolean("published").default(false).notNull(),
    publishedAt: timestamp("published_at", { withTimezone: true }),
    ...timestamps,
  },
  (table) => [index("documents_category_idx").on(table.category)],
);
export const announcements = pgTable("announcements", {
  id: uuid("id").defaultRandom().primaryKey(),
  title: varchar("title", { length: 240 }).notNull(),
  body: text("body").notNull(),
  audience: jsonb("audience").notNull(),
  authorId: uuid("author_id")
    .notNull()
    .references(() => users.id),
  publishedAt: timestamp("published_at", { withTimezone: true }),
  expiresAt: timestamp("expires_at", { withTimezone: true }),
  ...timestamps,
});
export const newsletterSubscriptions = pgTable(
  "newsletter_subscriptions",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    email: varchar("email", { length: 320 }).notNull(),
    confirmedAt: timestamp("confirmed_at", { withTimezone: true }),
    unsubscribedAt: timestamp("unsubscribed_at", { withTimezone: true }),
    createdAt: timestamp("created_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
  },
  (table) => [uniqueIndex("newsletter_email_unique").on(table.email)],
);
export const siteSettings = pgTable("site_settings", {
  key: varchar("key", { length: 160 }).primaryKey(),
  value: jsonb("value").notNull(),
  updatedBy: uuid("updated_by").references(() => users.id),
  updatedAt: timestamp("updated_at", { withTimezone: true })
    .defaultNow()
    .notNull(),
});
export const auditLogs = pgTable(
  "audit_logs",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    actorId: uuid("actor_id").references(() => users.id),
    action: varchar("action", { length: 100 }).notNull(),
    entity: varchar("entity", { length: 100 }).notNull(),
    entityId: varchar("entity_id", { length: 100 }),
    requestId: varchar("request_id", { length: 100 }),
    metadata: jsonb("metadata"),
    createdAt: timestamp("created_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
  },
  (table) => [
    index("audit_actor_idx").on(table.actorId),
    index("audit_created_idx").on(table.createdAt),
    index("audit_entity_idx").on(table.entity, table.entityId),
  ],
);
