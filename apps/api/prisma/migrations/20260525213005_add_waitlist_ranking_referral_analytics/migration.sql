-- CreateTable
CREATE TABLE "early_access_users" (
    "id" UUID NOT NULL,
    "name" VARCHAR(100) NOT NULL,
    "email" VARCHAR(255) NOT NULL,
    "sport" VARCHAR(64) NOT NULL,
    "phone" VARCHAR(20),
    "source" VARCHAR(64),
    "ip_hash" VARCHAR(64),
    "user_agent" VARCHAR(512),
    "waitlist_rank" INTEGER,
    "referral_code" VARCHAR(12),
    "referred_by" VARCHAR(12),
    "status" VARCHAR(32) NOT NULL DEFAULT 'pending',
    "welcome_email_sent" BOOLEAN NOT NULL DEFAULT false,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "early_access_users_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "contact_inquiries" (
    "id" UUID NOT NULL,
    "name" VARCHAR(100) NOT NULL,
    "email" VARCHAR(255) NOT NULL,
    "subject" VARCHAR(200) NOT NULL,
    "message" TEXT NOT NULL,
    "ip_hash" VARCHAR(64),
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "contact_inquiries_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "newsletter_subscribers" (
    "id" UUID NOT NULL,
    "email" VARCHAR(255) NOT NULL,
    "source" VARCHAR(64),
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "newsletter_subscribers_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "analytics_events" (
    "id" BIGSERIAL NOT NULL,
    "event" VARCHAR(64) NOT NULL,
    "path" VARCHAR(512),
    "session_id" VARCHAR(64),
    "properties" JSONB,
    "ip_hash" VARCHAR(64),
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "analytics_events_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "early_access_users_email_key" ON "early_access_users"("email");

-- CreateIndex
CREATE UNIQUE INDEX "early_access_users_referral_code_key" ON "early_access_users"("referral_code");

-- CreateIndex
CREATE INDEX "early_access_users_created_at_idx" ON "early_access_users"("created_at");

-- CreateIndex
CREATE INDEX "early_access_users_email_idx" ON "early_access_users"("email");

-- CreateIndex
CREATE INDEX "early_access_users_waitlist_rank_idx" ON "early_access_users"("waitlist_rank");

-- CreateIndex
CREATE INDEX "early_access_users_referral_code_idx" ON "early_access_users"("referral_code");

-- CreateIndex
CREATE INDEX "contact_inquiries_created_at_idx" ON "contact_inquiries"("created_at");

-- CreateIndex
CREATE INDEX "contact_inquiries_email_idx" ON "contact_inquiries"("email");

-- CreateIndex
CREATE UNIQUE INDEX "newsletter_subscribers_email_key" ON "newsletter_subscribers"("email");

-- CreateIndex
CREATE INDEX "analytics_events_event_created_at_idx" ON "analytics_events"("event", "created_at");

-- CreateIndex
CREATE INDEX "analytics_events_created_at_idx" ON "analytics_events"("created_at");
