# Notion Workshop data sources

The 17 December 2026 guide outage was a Notion API compatibility failure, not lost article text or a disconnected credential. Adding empty data sources to the existing Workshop database made the older `databases.query` endpoint return `multiple_data_sources_for_database`.

The existing database is `3b30d601-4acc-80c9-bee6-d95709efd209`; its content source is `0010d601-4acc-8295-9519-07ed024a3679`. The phone-addiction guide remains Published and has its public Blog Post text. The two other sources have only a Name field. They are not queried or deleted by this fix.

`lib/notion/contentDatabaseQuery.ts` keeps existing single-source reads unchanged. Only that exact Notion error enables the API 2025-09-03 path. It retrieves the configured database's source list, verifies a unique source with Title, Slug, Status, Content Type and Blog Post properties, then queries that source with the unchanged publication/type filters and pagination.

The source choice is cached for five minutes and shared by concurrent article/tool requests. Query failures invalidate it and propagate; no expired public data or unpublished fallback is served. No database write can follow a failed/ambiguous source resolution.

`NOTION_BLOG_DATA_SOURCE_ID` is optional. Set it only when multiple sources intentionally have the same content schema. It must belong to `NOTION_BLOG_DB_ID` (or the existing `NOTION_ARTICLES_DB_ID` fallback) and match the content schema. A wrong ID fails before querying rows. The deployed database ID and credentials do not need changing for this incident.

The content-specific modern client does not change CRM clients, authentication, WhatsApp commands, private Protocol fields, the locked cron wrapper, or webhook signature verification. The public body remains Notion's Blog Post field mapped to `protocols.problem`.

Validation covers single-source compatibility, empty/ambiguous sources, explicit source membership, pagination/filter preservation, coalesced discovery and failure handling.
