CREATE TABLE editions (
  version INTEGER PRIMARY KEY,
  editor TEXT NOT NULL,
  created TEXT NOT NULL,
  content TEXT NOT NULL
);
--> statement-breakpoint
CREATE TABLE editors (
  alias TEXT PRIMARY KEY,
  mailbox TEXT NOT NULL UNIQUE
);
