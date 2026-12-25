---
title: "Domain Glossary - device-model-contract"
summary: "Terms the device model run introduces or relies on."
status: "active"
version: "0.1.0"
---
# Domain Glossary - device-model-contract

**Feature:** 0000001-device-model-contract

## Terms

| Term | Definition | Aliases | Used In |
|------|-----------|---------|---------|
| Device class | The kind of computer a listing describes: `mac`, `laptop-pc`, `desktop-pc`, or `server` | class | contracts, backend |
| OS | The operating system the listing ships with: `macos`, `windows`, `linux`, or `none` for a bare server | operating system | contracts, backend |
| Listing | One priced configuration from one seller on one date | offer | contracts, backend, web |
| Snapshot | The file of every listing from one collect run, at `data/listings/YYYY-MM-DD.json` | listing snapshot | backend |
| Chip variant | An Apple silicon chip with fixed CPU and GPU core counts, in `data/chips.json` | chip | contracts, backend |
| Form factor | The listing's physical shape. Today `desktop` or `laptop` | none | contracts, backend, web |
