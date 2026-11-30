PRAGMA application_id = 0x41524341;

CREATE TABLE schema_migrations (
    version     INTEGER PRIMARY KEY CHECK (version > 0),
    name        TEXT NOT NULL,
    checksum    TEXT NOT NULL,
    applied_at  TEXT NOT NULL
) STRICT;

CREATE TABLE sync_state (
    singleton          INTEGER PRIMARY KEY CHECK (singleton = 1),
    repository_digest  TEXT,
    data_revision      INTEGER NOT NULL DEFAULT 0 CHECK (data_revision >= 0),
    exported_revision  INTEGER NOT NULL DEFAULT 0
        CHECK (exported_revision >= 0 AND exported_revision <= data_revision)
) STRICT;

INSERT INTO sync_state(singleton) VALUES (1);

CREATE TABLE records (
    definition_id  TEXT PRIMARY KEY,
    kind           TEXT NOT NULL
        CHECK (kind IN ('scalar', 'collection', 'event'))
) STRICT;

CREATE TABLE scalar_records (
    definition_id  TEXT PRIMARY KEY,
    value_json     TEXT NOT NULL
        CHECK (json_valid(value_json))
        CHECK (json_type(value_json) IN
            ('text', 'integer', 'real', 'true', 'false')),
    effective_at   TEXT,
    recorded_at    TEXT NOT NULL,
    FOREIGN KEY (definition_id) REFERENCES records(definition_id)
        ON DELETE CASCADE
) STRICT;

CREATE TABLE collection_items (
    definition_id  TEXT NOT NULL,
    item_id        TEXT NOT NULL,
    payload_json   TEXT NOT NULL
        CHECK (json_valid(payload_json))
        CHECK (json_type(payload_json) = 'object'),
    recorded_at    TEXT NOT NULL,
    PRIMARY KEY (definition_id, item_id),
    FOREIGN KEY (definition_id) REFERENCES records(definition_id)
        ON DELETE CASCADE
) STRICT;

CREATE TABLE event_entries (
    definition_id  TEXT NOT NULL,
    event_id        TEXT NOT NULL,
    occurred_at     TEXT NOT NULL,
    payload_json    TEXT NOT NULL
        CHECK (json_valid(payload_json))
        CHECK (json_type(payload_json) = 'object'),
    recorded_at     TEXT NOT NULL,
    PRIMARY KEY (definition_id, event_id),
    FOREIGN KEY (definition_id) REFERENCES records(definition_id)
        ON DELETE CASCADE
) STRICT;

CREATE INDEX idx_event_entries_time
    ON event_entries(definition_id, occurred_at, event_id);

CREATE TRIGGER records_kind_immutable
BEFORE UPDATE OF kind ON records
WHEN NEW.kind <> OLD.kind
BEGIN
    SELECT RAISE(ABORT, 'record kind is immutable');
END;

CREATE TRIGGER scalar_records_kind_guard
BEFORE INSERT ON scalar_records
WHEN (SELECT kind FROM records WHERE definition_id = NEW.definition_id)
    IS NOT 'scalar'
BEGIN
    SELECT RAISE(ABORT, 'scalar payload requires scalar record');
END;

CREATE TRIGGER collection_items_kind_guard
BEFORE INSERT ON collection_items
WHEN (SELECT kind FROM records WHERE definition_id = NEW.definition_id)
    IS NOT 'collection'
BEGIN
    SELECT RAISE(ABORT, 'collection item requires collection record');
END;

CREATE TRIGGER event_entries_kind_guard
BEFORE INSERT ON event_entries
WHEN (SELECT kind FROM records WHERE definition_id = NEW.definition_id)
    IS NOT 'event'
BEGIN
    SELECT RAISE(ABORT, 'event entry requires event record');
END;

CREATE TRIGGER scalar_records_parent_immutable
BEFORE UPDATE OF definition_id ON scalar_records
WHEN NEW.definition_id <> OLD.definition_id
BEGIN
    SELECT RAISE(ABORT, 'record payload parent is immutable');
END;

CREATE TRIGGER collection_items_parent_immutable
BEFORE UPDATE OF definition_id ON collection_items
WHEN NEW.definition_id <> OLD.definition_id
BEGIN
    SELECT RAISE(ABORT, 'record payload parent is immutable');
END;

CREATE TRIGGER event_entries_parent_immutable
BEFORE UPDATE OF definition_id ON event_entries
WHEN NEW.definition_id <> OLD.definition_id
BEGIN
    SELECT RAISE(ABORT, 'record payload parent is immutable');
END;
