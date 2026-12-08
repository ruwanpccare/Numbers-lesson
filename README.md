# සංඛ්‍යා වික්‍රමය — GitHub Pages අනුවාදය

## A. ක්‍රීඩාව online කිරීම
1. github.com → **New repository** → නම: `sankhya-game` → **Public** → Create.
2. **uploading an existing file** link එක → මෙම ෆෝල්ඩරයේ ගොනු සියල්ල ඇද දමන්න → **Commit changes**.
   (`index.html` repository එකේ මුල් තැන තිබිය යුතුයි, ෆෝල්ඩරයක් ඇතුළේ නොවේ.)
3. **Settings → Pages** → Source: **Deploy from a branch** → Branch: **main**, **/(root)** → **Save**.
4. මිනිත්තු කිහිපයකින් link එක ලැබේ: `https://USERNAME.github.io/sankhya-game/`

## B. ප්‍රතිඵල PostgreSQL වෙත තැන්පත් කිරීම (Supabase)
1. supabase.com හි නොමිලේ project එකක් සාදන්න.
2. **SQL Editor** හි `supabase.sql` අන්තර්ගතය paste කර **Run** කරන්න.
3. **Settings → API Keys** වෙතින් publishable key එකද, **Connect** වෙතින් Project URL එකද copy කරන්න.
4. GitHub හි `config.js` විවෘත කර ✏️ ඔබා විස්තර දෙක දමා **Commit** කරන්න.
5. ක්‍රීඩාව එක් වරක් අවසන් කර, Supabase → **Table Editor → game_results** බලන්න.

## දැනගත යුතු දේ
- publishable key එක සියල්ලන්ටම පෙනේ. එයින් කළ හැක්කේ නව පේළි එකතු කිරීම පමණි; ව්‍යාජ පේළි එකතු කිරීමටද හැකියි.
- නොමිලේ Supabase project එකක් දිනකිහිපයක් භාවිත නොකළොත් නවතී (pause). Dashboard එකෙන් නැවත ආරම්භ කළ හැක.
- දරුවාගේ මුල් නම පමණක් යොදන්න.

## 🌱 ඉගෙනුම් ක්‍රියාකාරකම
පරීක්ෂණයෙන් අසමත් වන දරුවාට `learn.html` පිටුව දෙන්න (link එකේ අගට `/learn.html`). සැලැස්ම: `TEACHING.md`.
