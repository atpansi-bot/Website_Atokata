# Struktur Atokata (empat produk, satu app)

```text
src/
├── routes/                    # SEMUA halaman (file-based)
│   ├── index, profile, projects*, social*, games*, search, …
│   ├── help*                  # → help.atokata.my.id
│   ├── botforge*              # → botforge.atokata.my.id
│   └── walkthruism*           # → walkthruism.atokata.my.id
│
├── data/                      # konten per produk
│   ├── site.ts, profile.ts, projects.ts, social.ts, games.ts, hobbies.ts   ← HUB
│   ├── help.ts                                                             ← HELP
│   └── walkthruism/                                                        ← WALKTHRUISM
│
├── components/
│   ├── layout/, ui/           # bersama
│   ├── games/, search/, contact/   ← HUB
│   └── walkthruism/                ← WALKTHRUISM
│
├── lib/
│   ├── seo, auth, utils, …    # bersama
│   └── walkthruism/           ← WALKTHRUISM domain
│
└── features/                  # peta produk (dokumentasi navigasi kode)
    ├── hub/
    ├── help/
    ├── botforge/
    └── walkthruism/

scripts/
├── walkthruism/               # pipeline data game
└── *.mjs                      # tooling bersama

public/walkthruism/data/       # JSON statis Walkthruism
server/middleware/             # host → path (4 domain)
vercel.json
```

| Produk | Domain | Kode utama |
|--------|--------|------------|
| Hub | atokata.my.id | `data/site|profile|…`, `routes/index|profile|…` |
| Help | help.atokata.my.id | `data/help.ts`, `routes/help*` |
| Botforge | botforge.atokata.my.id | `routes/botforge.tsx` |
| Walkthruism | walkthruism.atokata.my.id | `data|lib|components|routes` walkthruism |
