document.addEventListener("DOMContentLoaded", () => {
    // 页面样式、字体与图标资源已由 docs.html 的 head 静态加载。
    // Documentation markup is delivered in docs.html for reliable crawling without JavaScript rendering.

    // ==========================================
    // 3. Execution Logic (Enhanced)
    // ==========================================
    function initApp() {
        // ==========================================
        // Background Music
        // ==========================================
        const bgMusic = new Audio('mp3/Music.mp3');
        bgMusic.volume = 0.4;
        bgMusic.loop = true;
        let musicStarted = false;
        function startMusic() {
            if (!musicStarted) {
                musicStarted = true;
                bgMusic.play().catch(() => {});
                document.removeEventListener('click', startMusic);
                document.removeEventListener('touchstart', startMusic);
                document.removeEventListener('keydown', startMusic);
            }
        }
        document.addEventListener('click', startMusic);
        document.addEventListener('touchstart', startMusic);
        document.addEventListener('keydown', startMusic);

        // ==========================================
        // Custom Glow Cursor
        // ==========================================
        const cursorGlow = document.getElementById('cursor-glow');
        if (cursorGlow && !window.matchMedia('(max-width:1024px)').matches) {
            let mouseX = 0, mouseY = 0, glowX = 0, glowY = 0;
            document.addEventListener('mousemove', e => {
                mouseX = e.clientX; mouseY = e.clientY;
                cursorGlow.style.opacity = '1';
            });
            document.addEventListener('mouseleave', () => cursorGlow.style.opacity = '0');
            
            function animateCursor() {
                glowX += (mouseX - glowX) * 0.08;
                glowY += (mouseY - glowY) * 0.08;
                cursorGlow.style.left = glowX + 'px';
                cursorGlow.style.top = glowY + 'px';
                requestAnimationFrame(animateCursor);
            }
            animateCursor();
        }

        // ==========================================
        // Magnetic Effect
        // ==========================================
        function initMagnetic(selector, strength = 0.2) {
            if (window.matchMedia('(max-width:768px)').matches) return;
            document.querySelectorAll(selector).forEach(el => {
                el.addEventListener('mousemove', e => {
                    const rect = el.getBoundingClientRect();
                    const x = e.clientX - rect.left - rect.width / 2;
                    const y = e.clientY - rect.top - rect.height / 2;
                    el.style.transform = `translate(${x * strength}px, ${y * strength}px)`;
                    el.style.transition = 'transform 0.15s cubic-bezier(0.16, 1, 0.3, 1)';
                });
                el.addEventListener('mouseleave', () => {
                    el.style.transform = 'translate(0, 0)';
                    el.style.transition = 'transform 0.6s cubic-bezier(0.16, 1, 0.3, 1)';
                });
            });
        }
        initMagnetic('.qq-btn, .copy-btn-abs, .nav-links a', 0.2);

        // ==========================================
        // Ripple Effect
        // ==========================================
        function createRipple(e) {
            const btn = e.currentTarget;
            const rect = btn.getBoundingClientRect();
            const ripple = document.createElement('span');
            const size = Math.max(rect.width, rect.height) * 2;
            ripple.style.cssText = `
                position: absolute; width: ${size}px; height: ${size}px;
                left: ${e.clientX - rect.left - size/2}px;
                top: ${e.clientY - rect.top - size/2}px;
                background: rgba(255,255,255,0.25); border-radius: 50%;
                transform: scale(0); opacity: 1; pointer-events: none;
                animation: rippleEffect 0.6s cubic-bezier(0.16, 1, 0.3, 1) forwards;
                z-index: 10;
            `;
            btn.appendChild(ripple);
            setTimeout(() => ripple.remove(), 600);
        }
        document.querySelectorAll('.lang-btn, .qq-btn, .copy-btn-abs, .nav-links a, .docs-nav a').forEach(btn => {
            btn.addEventListener('click', createRipple);
        });

        // ==========================================
        // Background Video Logic
        // ==========================================
        const bgVideo = document.getElementById('anime-bg');
        if (bgVideo) {
            const isMobile = window.matchMedia('(max-width:768px)').matches;
            
            bgVideo.src = isMobile
                ? 'https://pub-f96a0dcbf19949a9a70e2d01b1808bd7.r2.dev/MobileWallpaper.mp4'
                : 'https://pub-f96a0dcbf19949a9a70e2d01b1808bd7.r2.dev/DesktopWallpaper.mp4';
        }

        // ==========================================
        // Navbar Scroll Enhancement
        // ==========================================
        let lastScroll = 0;
        window.addEventListener('scroll', () => {
            const navbar = document.getElementById('navbar');
            if (navbar) {
                navbar.classList.toggle('scrolled', window.scrollY > 50);
                if (window.scrollY > lastScroll && window.scrollY > 200) {
                    navbar.style.transform = 'translateX(-50%) translateY(-120%)';
                } else {
                    navbar.style.transform = 'translateX(-50%) translateY(0)';
                }
            }
            lastScroll = window.scrollY;
        });

        // ==========================================
        // Scroll Reveal Animation (Blur Dissipation)
        // ==========================================
        const observer = new IntersectionObserver(entries => {
            entries.forEach((e, idx) => { 
                if (e.isIntersecting) { 
                    setTimeout(() => e.target.classList.add('active'), idx * 50);
                    observer.unobserve(e.target); 
                } 
            });
        }, { threshold: .08, rootMargin: '0px 0px -40px 0px' });
        document.querySelectorAll('.reveal').forEach(el => observer.observe(el));

        // ==========================================
        // Document Sidebar Highlight Sync
        // ==========================================
        const docBlocks = document.querySelectorAll('.doc-block[id], .qq-banner[id]');
        const docLinks = document.querySelectorAll('.docs-nav a[href^="#"]');
        if(docBlocks.length > 0 && docLinks.length > 0) {
            window.addEventListener('scroll', () => {
                let cur = '';
                docBlocks.forEach(b => { if (b.getBoundingClientRect().top < 300) cur = b.id; });
                docLinks.forEach(l => l.classList.toggle('active', l.getAttribute('href') === '#' + cur));
            });
        }

        // ==========================================
        // Download Dropdown Toggle
        // ==========================================
        const wrap = document.getElementById('dlWrap');
        const btn = document.getElementById('dlBtn');
        if(btn && wrap) {
            btn.addEventListener('click', e => { 
                e.stopPropagation(); 
                wrap.classList.toggle('open'); 
            });
            document.addEventListener('click', e => { 
                if (!wrap.contains(e.target)) wrap.classList.remove('open'); 
            });
        }

        // ====================================================
        // Code Presentation Snippets
        // ====================================================
        const codeData = [
    {
        "id": "php",
        "name": "PHP 7.2+",
        "code": "<?php\n// PHP 7.2+，需要 openssl 扩展。仅演示「签名 + 加密信封」的最小实现。\nconst API_URL     = 'https://YOUR_API_DOMAIN/Verifyfile/api.php';\nconst APP_KEY     = 'gy_XXXXXXXXXXXXXXXXXXXX';   // 后台「应用管理」里的 App Key（公开）\nconst APP_SECRET  = 'YOUR_64_HEX_APP_SECRET';    // 后台「通讯与安全」里的 App Secret（保密）\nconst CARD_CODE   = 'YOUR_CARD_CODE';\nconst DEVICE_HASH = 'YOUR_STABLE_DEVICE_HASH';   // 持久化保存，不要每次运行都变\n\nfunction b64u($bin) { return rtrim(strtr(base64_encode($bin), '+/', '-_'), '='); }\n\nfunction hmac256($key, $data) { return hash_hmac('sha256', $data, $key, true); }\n\nfunction hkdf($ikm, $salt, $info, $len = 32)\n{\n    $prk = hmac256($salt, $ikm);\n    $out = ''; $t = ''; $i = 1;\n    while (strlen($out) < $len) {\n        $t = hmac256($prk, $t . $info . chr($i++));\n        $out .= $t;\n    }\n    return substr($out, 0, $len);\n}\n\nfunction derive_keys($secretHex, $kid)\n{\n    $master = hex2bin($secretHex);\n    $salt   = 'GYSIGN|' . $kid;\n    return [\n        'enc'  => hkdf($master, $salt, 'GYSIGN/req/enc'),\n        'mac'  => hkdf($master, $salt, 'GYSIGN/req/mac'),\n        'renc' => hkdf($master, $salt, 'GYSIGN/res/enc'),\n        'rmac' => hkdf($master, $salt, 'GYSIGN/res/mac'),\n    ];\n}\n\nfunction seal($keys, $ts, $n, $plain)\n{\n    $iv  = substr(hmac256($keys['enc'], 'GYSIGN/iv/' . $ts . '/' . $n), 0, 16);\n    $ct  = openssl_encrypt($plain, 'aes-256-cbc', $keys['enc'], OPENSSL_RAW_DATA, $iv);\n    $tag = hmac256($keys['mac'], 'GYSIGN/t' . $iv . $ct);\n    return b64u($iv . $ct . $tag);\n}\n\nfunction open_payload($keys, $ts, $n, $p)\n{\n    $blob = base64_decode(strtr($p, '-_', '+/') . str_repeat('=', (4 - strlen($p) % 4) % 4), true);\n    $iv   = substr($blob, 0, 16);\n    $tag  = substr($blob, -32);\n    $ct   = substr($blob, 16, strlen($blob) - 48);\n    if (!hash_equals(hmac256($keys['mac'], 'GYSIGN/t' . $iv . $ct), $tag)) {\n        throw new RuntimeException('响应验签失败');\n    }\n    return openssl_decrypt($ct, 'aes-256-cbc', $keys['enc'], OPENSSL_RAW_DATA, $iv);\n}\n\nfunction canonical($kid, $ts, $n, $enc, $p)\n{\n    return \"GYSIGN\\n4\\n{$kid}\\n{$ts}\\n{$n}\\n{$enc}\\n{$p}\";\n}\n\n$kid  = APP_KEY;\n$keys = derive_keys(APP_SECRET, $kid);\n$ts   = (string)time();\n$n    = bin2hex(random_bytes(8));\n$enc  = 'aes256cbc-hmac256';\n\n$payload = json_encode([\n    'action'      => 'verify',\n    'card_code'   => CARD_CODE,\n    'device_hash' => DEVICE_HASH,\n], JSON_UNESCAPED_UNICODE);\n\n$p   = seal($keys, $ts, $n, $payload);\n$sig = bin2hex(hmac256($keys['mac'], canonical($kid, $ts, $n, $enc, $p)));\n\n$body = json_encode([\n    'v' => 4, 'kid' => $kid, 'ts' => $ts, 'n' => $n,\n    'enc' => $enc, 'p' => $p, 'sig' => $sig,\n]);\n\n$ch = curl_init(API_URL);\ncurl_setopt_array($ch, [\n    CURLOPT_POST           => true,\n    CURLOPT_RETURNTRANSFER => true,\n    CURLOPT_POSTFIELDS     => $body,\n    CURLOPT_HTTPHEADER     => ['Content-Type: application/json'],\n    CURLOPT_CONNECTTIMEOUT => 5,\n    CURLOPT_TIMEOUT        => 15,\n]);\n$raw = curl_exec($ch);\ncurl_close($ch);\n\n$env = json_decode($raw, true);\nif (!isset($env['p'])) {\n    throw new RuntimeException('服务端返回了明文错误：' . ($env['msg'] ?? $raw));\n}\n\n$plain  = open_payload(['enc' => $keys['renc'], 'mac' => $keys['rmac']], $env['ts'], $env['n'], $env['p']);\n$result = json_decode($plain, true);\n\nif (($result['code'] ?? 0) !== 200) {\n    throw new RuntimeException('验证失败：' . ($result['msg'] ?? 'unknown'));\n}\n\necho '到期时间：' . $result['data']['expire_time'] . PHP_EOL;\n// 首次验证成功后 data.session 里会带 handle/secret/ttl，后续请求可用它复用票据密钥\n"
    },
    {
        "id": "python",
        "name": "Python 3",
        "code": "import base64\nimport hashlib\nimport hmac\nimport json\nimport os\nimport time\n\nimport requests\nfrom cryptography.hazmat.primitives.ciphers import Cipher, algorithms, modes\n\nAPI_URL = \"https://YOUR_API_DOMAIN/Verifyfile/api.php\"\nAPP_KEY = \"gy_XXXXXXXXXXXXXXXXXXXX\"      # 公开身份标识\nAPP_SECRET = \"YOUR_64_HEX_APP_SECRET\"    # 通讯密钥，切勿泄露\nCARD_CODE = \"YOUR_CARD_CODE\"\nDEVICE_HASH = \"YOUR_STABLE_DEVICE_HASH\"  # 持久化保存\n\nENC = \"aes256cbc-hmac256\"\n\n\ndef hmac256(key: bytes, data: bytes) -> bytes:\n    return hmac.new(key, data, hashlib.sha256).digest()\n\n\ndef hkdf(ikm: bytes, salt: bytes, info: str, length: int = 32) -> bytes:\n    prk = hmac256(salt, ikm)\n    out, block, counter = b\"\", b\"\", 1\n    while len(out) < length:\n        block = hmac256(prk, block + info.encode() + bytes([counter]))\n        out += block\n        counter += 1\n    return out[:length]\n\n\ndef derive_keys(secret_hex: str, kid: str) -> dict:\n    master = bytes.fromhex(secret_hex)\n    salt = f\"GYSIGN|{kid}\".encode()\n    return {\n        \"enc\": hkdf(master, salt, \"GYSIGN/req/enc\"),\n        \"mac\": hkdf(master, salt, \"GYSIGN/req/mac\"),\n        \"renc\": hkdf(master, salt, \"GYSIGN/res/enc\"),\n        \"rmac\": hkdf(master, salt, \"GYSIGN/res/mac\"),\n    }\n\n\ndef b64u(data: bytes) -> str:\n    return base64.urlsafe_b64encode(data).rstrip(b\"=\").decode()\n\n\ndef b64u_dec(text: str) -> bytes:\n    return base64.urlsafe_b64decode(text + \"=\" * ((4 - len(text) % 4) % 4))\n\n\ndef seal(keys: dict, ts: str, n: str, plain: str) -> str:\n    iv = hmac256(keys[\"enc\"], f\"GYSIGN/iv/{ts}/{n}\".encode())[:16]\n    pad = 16 - len(plain.encode()) % 16\n    data = plain.encode() + bytes([pad]) * pad\n    enc = Cipher(algorithms.AES(keys[\"enc\"]), modes.CBC(iv)).encryptor()\n    ct = enc.update(data) + enc.finalize()\n    tag = hmac256(keys[\"mac\"], b\"GYSIGN/t\" + iv + ct)\n    return b64u(iv + ct + tag)\n\n\ndef open_payload(keys: dict, ts: str, n: str, p: str) -> str:\n    blob = b64u_dec(p)\n    iv, tag, ct = blob[:16], blob[-32:], blob[16:-32]\n    if not hmac.compare_digest(hmac256(keys[\"mac\"], b\"GYSIGN/t\" + iv + ct), tag):\n        raise RuntimeError(\"响应验签失败\")\n    dec = Cipher(algorithms.AES(keys[\"enc\"]), modes.CBC(iv)).decryptor()\n    data = dec.update(ct) + dec.finalize()\n    return data[:-data[-1]].decode()\n\n\ndef canonical(kid: str, ts: str, n: str, enc: str, p: str) -> str:\n    return \"\\n\".join([\"GYSIGN\", \"4\", kid, ts, n, enc, p])\n\n\ndef main() -> None:\n    keys = derive_keys(APP_SECRET, APP_KEY)\n    ts = str(int(time.time()))\n    n = os.urandom(8).hex()\n\n    payload = json.dumps(\n        {\"action\": \"verify\", \"card_code\": CARD_CODE, \"device_hash\": DEVICE_HASH},\n        ensure_ascii=False,\n    )\n    p = seal(keys, ts, n, payload)\n    sig = hmac256(keys[\"mac\"], canonical(APP_KEY, ts, n, ENC, p).encode()).hex()\n\n    body = {\"v\": 4, \"kid\": APP_KEY, \"ts\": ts, \"n\": n, \"enc\": ENC, \"p\": p, \"sig\": sig}\n    resp = requests.post(API_URL, json=body, timeout=(5, 15))\n    env = resp.json()\n\n    if \"p\" not in env:\n        raise RuntimeError(f\"服务端返回明文错误：{env.get('msg')}\")\n\n    result = json.loads(open_payload(\n        {\"enc\": keys[\"renc\"], \"mac\": keys[\"rmac\"]}, env[\"ts\"], env[\"n\"], env[\"p\"]\n    ))\n\n    if result.get(\"code\") != 200:\n        raise RuntimeError(f\"验证失败：{result.get('msg')}\")\n\n    print(\"到期时间：\", result[\"data\"][\"expire_time\"])\n\n\nif __name__ == \"__main__\":\n    main()\n"
    },
    {
        "id": "nodejs",
        "name": "JavaScript / Node.js",
        "code": "// Node.js 18+，只用内置模块。\nconst crypto = require('node:crypto');\n\nconst API_URL = 'https://YOUR_API_DOMAIN/Verifyfile/api.php';\nconst APP_KEY = 'gy_XXXXXXXXXXXXXXXXXXXX';      // 公开身份标识\nconst APP_SECRET = 'YOUR_64_HEX_APP_SECRET';    // 通讯密钥，切勿泄露\nconst CARD_CODE = 'YOUR_CARD_CODE';\nconst DEVICE_HASH = 'YOUR_STABLE_DEVICE_HASH';  // 持久化保存\n\nconst ENC = 'aes256cbc-hmac256';\n\nconst hmac256 = (key, data) => crypto.createHmac('sha256', key).update(data).digest();\n\nfunction hkdf(ikm, salt, info, len = 32) {\n  return Buffer.from(crypto.hkdfSync('sha256', ikm, Buffer.from(salt), Buffer.from(info), len));\n}\n\nfunction deriveKeys(secretHex, kid) {\n  const master = Buffer.from(secretHex, 'hex');\n  const salt = 'GYSIGN|' + kid;\n  return {\n    enc: hkdf(master, salt, 'GYSIGN/req/enc'),\n    mac: hkdf(master, salt, 'GYSIGN/req/mac'),\n    renc: hkdf(master, salt, 'GYSIGN/res/enc'),\n    rmac: hkdf(master, salt, 'GYSIGN/res/mac'),\n  };\n}\n\nfunction seal(keys, ts, n, plain) {\n  const iv = hmac256(keys.enc, `GYSIGN/iv/${ts}/${n}`).subarray(0, 16);\n  const cipher = crypto.createCipheriv('aes-256-cbc', keys.enc, iv);\n  const ct = Buffer.concat([cipher.update(Buffer.from(plain, 'utf8')), cipher.final()]);\n  const tag = hmac256(keys.mac, Buffer.concat([Buffer.from('GYSIGN/t'), iv, ct]));\n  return Buffer.concat([iv, ct, tag]).toString('base64url');\n}\n\nfunction openPayload(keys, ts, n, p) {\n  const blob = Buffer.from(p, 'base64url');\n  const iv = blob.subarray(0, 16);\n  const tag = blob.subarray(-32);\n  const ct = blob.subarray(16, -32);\n  const expect = hmac256(keys.mac, Buffer.concat([Buffer.from('GYSIGN/t'), iv, ct]));\n  if (!crypto.timingSafeEqual(expect, tag)) throw new Error('响应验签失败');\n  const decipher = crypto.createDecipheriv('aes-256-cbc', keys.enc, iv);\n  return Buffer.concat([decipher.update(ct), decipher.final()]).toString('utf8');\n}\n\nconst canonical = (kid, ts, n, enc, p) => ['GYSIGN', '4', kid, ts, n, enc, p].join('\\n');\n\nasync function main() {\n  const keys = deriveKeys(APP_SECRET, APP_KEY);\n  const ts = String(Math.floor(Date.now() / 1000));\n  const n = crypto.randomBytes(8).toString('hex');\n\n  const payload = JSON.stringify({ action: 'verify', card_code: CARD_CODE, device_hash: DEVICE_HASH });\n  const p = seal(keys, ts, n, payload);\n  const sig = crypto.createHmac('sha256', keys.mac).update(canonical(APP_KEY, ts, n, ENC, p)).digest('hex');\n\n  const res = await fetch(API_URL, {\n    method: 'POST',\n    headers: { 'Content-Type': 'application/json' },\n    body: JSON.stringify({ v: 4, kid: APP_KEY, ts, n, enc: ENC, p, sig }),\n    signal: AbortSignal.timeout(15000),\n  });\n\n  const env = await res.json();\n  if (!env.p) throw new Error('服务端返回明文错误：' + (env.msg || JSON.stringify(env)));\n\n  const result = JSON.parse(openPayload({ enc: keys.renc, mac: keys.rmac }, env.ts, env.n, env.p));\n  if (result.code !== 200) throw new Error('验证失败：' + result.msg);\n\n  console.log('到期时间：', result.data.expire_time);\n}\n\nmain().catch(err => { console.error(err.message); process.exitCode = 1; });\n"
    },
    {
        "id": "e",
        "name": "易语言（精易模块）",
        "code": ".版本 2\n\n' 依赖：精易模块 v11.1.5+，以及工程内的「GuYi Access 通讯模块 v2026.11.29.txt」\n' 模块已封装 HKDF、AES-256-CBC、HMAC-SHA256、防重放，这里只演示业务调用。\n\n.程序集 窗口程序集_启动窗口\n\n.子程序 _按钮_验证_被单击\n.局部变量 结果, GuYi验证结果\n.局部变量 公告, 文本型\n\nGuYi初始化 ()\n\n' AppKey 与 AppSecret 从后台「应用管理 / 通讯与安全」获取\n.如果真 (GuYi完整验证 (“https://你的域名/Verifyfile/api.php”, “gy_XXXXXXXXXXXXXXXXXXXX”, “你的64位AppSecret”, 编辑框_卡密.内容, 结果))\n    信息框 (“授权成功” ＋ #换行符 ＋ “到期时间：” ＋ 结果.到期时间 ＋ #换行符 ＋ 结果.剩余时间描述, 0, “GuYi Access”)\n    ' 首次成功后模块自动缓存会话票据，后续心跳无需再传 AppSecret\n.否则\n    信息框 (“授权失败：” ＋ 结果.消息, 0, “GuYi Access”)\n.如果真结束\n\n' 只取公开云变量（公告 / 开关），不需要卡密\n公告 ＝ GuYi获取云变量 (“https://你的域名/Verifyfile/api.php”, “gy_XXXXXXXXXXXXXXXXXXXX”, “你的64位AppSecret”, “notice”)\n\n' 心跳（用缓存凭证，建议 5~15 分钟一次）\nGuYi心跳 ()\n"
    }
];


        // Lightweight syntax coloring: keep the existing code-panel appearance and copyable source.
        function highlightCode(source, language) {
            const escapeHtml = (value) => value.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
            // 易语言用单引号写注释，通用 token 规则会误判成字符串，直接原样输出
            if (language === 'e') return escapeHtml(source);
            const hashComments = language === 'python' || language === 'php';
            const tokenRegex = hashComments
                ? /(?:#.*|\/\*[\s\S]*?\*\/|\/\/[^\n]*|"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'|`(?:\\.|[^`\\])*`|\b\d+(?:\.\d+)?\b|\b[A-Za-z_$][\w$]*\b)/g
                : /(?:\/\*[\s\S]*?\*\/|\/\/[^\n]*|"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'|`(?:\\.|[^`\\])*`|\b\d+(?:\.\d+)?\b|\b[A-Za-z_$][\w$]*\b)/g;
            const keywords = new Set("abstract as async await break byte case catch chan char class const continue crate default defer do else enum error export extends false final finally fn for func function go if implements import in interface let map match module mut new nil null nullptr package pass private protected public raise readonly return self static struct super switch synchronized this throw throws true try type typeof undefined unsafe use using var void volatile while yield bool boolean double float int integer long object short string uint ulong dynamic decimal Task HttpClient JsonElement JsonDocument Value Map String Integer System Console Cipher SecretKeySpec GCMParameterSpec ObjectMapper HttpRequest HttpResponse StandardCharsets Base64 Duration Nonce Aes256Gcm AESGCM requests json hashlib md5 time bytes def from with open print except finally lambda and or not is None True False dict list tuple std vector auto include define main size_t unsigned constexpr inline array template typename default append make len panic fmt io errors http aes cipher hex strings Result Ok Err Some Box dyn impl Self pub use crate".split(/\s+/));
            let output = '';
            let cursor = 0;
            let match;
            while ((match = tokenRegex.exec(source)) !== null) {
                output += escapeHtml(source.slice(cursor, match.index));
                const token = match[0];
                let cls = '';
                if (((hashComments && token.startsWith('#')) || token.startsWith('//') || token.startsWith('/*'))) cls = 'c';
                else if (/^(?:"|'|`)/.test(token)) cls = 's';
                else if (/^\d/.test(token)) cls = 't';
                else if (keywords.has(token)) cls = 'k';
                else if (/^[A-Za-z_$][\w$]*$/.test(token) && /^\s*\(/.test(source.slice(match.index + token.length))) cls = 'f';
                output += cls ? `<span class="${cls}">${escapeHtml(token)}</span>` : escapeHtml(token);
                cursor = match.index + token.length;
            }
            output += escapeHtml(source.slice(cursor));
            return output;
        }

        const langList = document.getElementById('lang-list');
        const codeBody = document.getElementById('code-body');
        if (langList && codeBody) {
            codeData.forEach((item, i) => {
                const btn = document.createElement('button');
                btn.className = `lang-btn ${i === 0 ? 'active' : ''}`;
                btn.innerText = item.name;
                btn.onclick = () => switchCode(i);
                langList.appendChild(btn);
                const pane = document.createElement('div');
                pane.className = `code-pane ${i === 0 ? 'active' : ''}`;
                pane.innerHTML = `<pre>${highlightCode(item.code, item.id)}</pre>`;
                codeBody.appendChild(pane);
            });
        }

        window.switchCode = function(i) {
            document.querySelectorAll('.lang-btn').forEach((b, j) => b.classList.toggle('active', j === i));
            document.querySelectorAll('.code-pane').forEach((p, j) => p.classList.toggle('active', j === i));
        };

        window.copyCurrentCode = function() {
            const pre = document.querySelector('.code-pane.active pre');
            if (pre) navigator.clipboard.writeText(pre.innerText).then(() => {
                const t = document.getElementById('toast');
                if(t){
                    t.classList.add('show');
                    setTimeout(() => t.classList.remove('show'), 2000);
                }
            });
        };
    }
    initApp();
});
