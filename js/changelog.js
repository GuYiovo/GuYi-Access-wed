(() => {
    "use strict";

    const VERSION_URL = "https://cloudvariables.pages.dev/GuYiAccessversionnumbervariable.txt";
    const FALLBACK_VERSION = "2026.11.29";
    const INDEX_URL = "changelog/index.json";
    const PAGE_SIZE = 8;

    const byId = (id) => document.getElementById(id);

    async function fetchFresh(url) {
        const requestUrl = new URL(url, document.baseURI);
        requestUrl.searchParams.set("_", String(Date.now()));
        return fetch(requestUrl.toString(), { cache: "no-store", credentials: "omit" });
    }

    async function syncLatestVersion() {
        const versionNode = byId("nav-latest-version");
        const statusNode = byId("latest-version-status");
        const downloadVersionNode = byId("download-version");
        if (versionNode) versionNode.textContent = FALLBACK_VERSION;
        if (downloadVersionNode) downloadVersionNode.textContent = FALLBACK_VERSION;

        try {
            const response = await fetchFresh(VERSION_URL);
            if (!response.ok) throw new Error(`HTTP ${response.status}`);
            const version = (await response.text()).trim();
            if (!version || version.length > 64 || !/^[\w.+-]+$/.test(version)) {
                throw new Error("云端版本号内容格式不正确");
            }
            // 云端若仍是旧值，不覆盖本地已确认的版本，避免把页面降级
            const display = version.localeCompare(FALLBACK_VERSION, "en") >= 0 ? version : FALLBACK_VERSION;
            if (versionNode) versionNode.textContent = display;
            if (downloadVersionNode) downloadVersionNode.textContent = display;
            if (statusNode) {
                statusNode.textContent = display === version ? "已同步云端版本号" : "云端版本低于本地，显示本地版本";
            }
        } catch (error) {
            console.warn("GuYi Access 云端版本号读取失败：", error);
            if (statusNode) statusNode.textContent = "云端暂不可读取，当前显示最近确认版本";
        }
    }

    function escapeHtml(value) {
        return String(value).replace(/[&<>"']/g, (char) => ({
            "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
        })[char]);
    }

    function renderInline(value) {
        let text = escapeHtml(value);
        const codeTokens = [];
        text = text.replace(/`([^`]+)`/g, (_match, code) => {
            const token = `@@CODE${codeTokens.length}@@`;
            codeTokens.push(`<code>${code}</code>`);
            return token;
        });
        text = text.replace(/\[([^\]]+)\]\((https?:\/\/[^\s)]+)\)/g,
            '<a href="$2" target="_blank" rel="noopener noreferrer">$1</a>');
        text = text.replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>");
        text = text.replace(/(^|[^*])\*([^*\n]+)\*/g, "$1<em>$2</em>");
        text = text.replace(/(^|[\s(])((?:https?:\/\/)[^\s<]+)/g, (_match, prefix, rawUrl) => {
            const url = rawUrl.replace(/[.,，。；;！!？?]+$/g, "");
            const suffix = rawUrl.slice(url.length);
            return `${prefix}<a href="${url}" target="_blank" rel="noopener noreferrer">${url}</a>${suffix}`;
        });
        codeTokens.forEach((html, index) => {
            text = text.replace(`@@CODE${index}@@`, html);
        });
        return text;
    }

    function renderMarkdown(markdown) {
        const lines = String(markdown).replace(/\r\n?/g, "\n").split("\n");
        const output = [];
        let listType = null;
        let paragraph = [];
        let codeBlock = false;
        let codeLines = [];
        let quoteLines = [];

        const closeList = () => {
            if (listType) output.push(listType === "ul" ? "</ul>" : "</ol>");
            listType = null;
        };
        const flushParagraph = () => {
            if (paragraph.length) {
                output.push(`<p>${renderInline(paragraph.join(" "))}</p>`);
                paragraph = [];
            }
        };
        const flushQuote = () => {
            if (quoteLines.length) {
                output.push(`<blockquote>${quoteLines.map(line => `<p>${renderInline(line)}</p>`).join("")}</blockquote>`);
                quoteLines = [];
            }
        };

        for (const line of lines) {
            if (/^\s*```/.test(line)) {
                flushParagraph(); flushQuote(); closeList();
                if (codeBlock) {
                    output.push(`<pre><code>${escapeHtml(codeLines.join("\n"))}</code></pre>`);
                    codeLines = [];
                    codeBlock = false;
                } else {
                    codeBlock = true;
                }
                continue;
            }
            if (codeBlock) { codeLines.push(line); continue; }

            const quote = line.match(/^\s*&gt;\s?(.*)$/) || line.match(/^\s*>\s?(.*)$/);
            if (quote) {
                flushParagraph(); closeList(); quoteLines.push(quote[1]); continue;
            }
            flushQuote();

            if (!line.trim()) { flushParagraph(); closeList(); continue; }
            if (/^\s*---+\s*$/.test(line)) { flushParagraph(); closeList(); output.push("<hr>"); continue; }

            const heading = line.match(/^\s*(#{1,3})\s+(.+)$/);
            if (heading) {
                flushParagraph(); closeList();
                const level = heading[1].length;
                output.push(`<h${level}>${renderInline(heading[2])}</h${level}>`);
                continue;
            }

            const unordered = line.match(/^(\s*)[-*]\s+(.+)$/);
            const ordered = line.match(/^(\s*)\d+\.\s+(.+)$/);
            if (unordered || ordered) {
                flushParagraph();
                const type = unordered ? "ul" : "ol";
                if (listType !== type) { closeList(); output.push(`<${type}>`); listType = type; }
                const match = unordered || ordered;
                const indent = Math.min(4, Math.floor(match[1].length / 2));
                output.push(`<li style="margin-left:${indent * 14}px">${renderInline(match[2])}</li>`);
                continue;
            }
            closeList();
            paragraph.push(line.trim());
        }
        flushParagraph(); flushQuote(); closeList();
        if (codeBlock) output.push(`<pre><code>${escapeHtml(codeLines.join("\n"))}</code></pre>`);
        return output.join("\n");
    }

    function initChangelog() {
        const listNode = byId("changelog-list");
        const paginationNode = byId("changelog-pagination");
        const pageStatusNode = byId("changelog-page-status");
        const prevButton = byId("changelog-prev");
        const nextButton = byId("changelog-next");
        const dialog = byId("changelog-dialog");
        const closeButton = byId("changelog-close");
        const contentNode = byId("changelog-content");
        const dialogDateNode = byId("changelog-dialog-date");
        const dialogTitleNode = byId("changelog-dialog-title");
        const countNode = byId("changelog-count");
        if (!listNode) return;

        let entries = [];
        let page = 0;

        function updatePager() {
            const pages = Math.max(1, Math.ceil(entries.length / PAGE_SIZE));
            paginationNode.hidden = pages <= 1;
            prevButton.disabled = page <= 0;
            nextButton.disabled = page >= pages - 1;
            pageStatusNode.textContent = `第 ${page + 1} / ${pages} 页`;
        }

        function renderEntries() {
            listNode.replaceChildren();
            if (!entries.length) {
                const empty = document.createElement("div");
                empty.className = "changelog-empty";
                empty.textContent = "暂时还没有版本更新记录。";
                listNode.appendChild(empty);
                updatePager();
                return;
            }

            const start = page * PAGE_SIZE;
            for (const entry of entries.slice(start, start + PAGE_SIZE)) {
                const button = document.createElement("button");
                button.type = "button";
                button.className = "changelog-entry";
                button.setAttribute("aria-label", `查看 ${entry.date} 版本更新内容`);

                const copy = document.createElement("span");
                copy.className = "changelog-entry-copy";
                const date = document.createElement("strong");
                date.className = "changelog-entry-date";
                date.textContent = entry.date;
                const title = document.createElement("span");
                title.className = "changelog-entry-title";
                title.textContent = entry.title || `版本 ${entry.version || entry.date}`;
                copy.append(date, title);

                const arrow = document.createElement("i");
                arrow.className = "fas fa-arrow-up-right-from-square changelog-entry-arrow";
                arrow.setAttribute("aria-hidden", "true");
                button.append(copy, arrow);
                button.addEventListener("click", () => openEntry(entry, button));
                listNode.appendChild(button);
            }
            updatePager();
        }

        async function openEntry(entry, trigger) {
            if (!/^[\w.-]+\.md$/.test(entry.file || "")) return;
            trigger.disabled = true;
            if (dialogDateNode) dialogDateNode.textContent = entry.date || "";
            if (dialogTitleNode) dialogTitleNode.textContent = entry.title || `版本 ${entry.version || entry.date}`;
            if (contentNode) contentNode.innerHTML = "<p>正在读取更新内容…</p>";
            if (dialog && !dialog.open) dialog.showModal();

            try {
                const response = await fetchFresh(`changelog/${entry.file}`);
                if (!response.ok) throw new Error(`HTTP ${response.status}`);
                const markdown = await response.text();
                if (contentNode) contentNode.innerHTML = renderMarkdown(markdown);
            } catch (error) {
                console.error("版本更新内容读取失败：", error);
                if (contentNode) contentNode.textContent = "更新内容读取失败，请检查 changelog 目录是否已完整部署。";
            } finally {
                trigger.disabled = false;
            }
        }

        prevButton.addEventListener("click", () => { if (page > 0) { page--; renderEntries(); } });
        nextButton.addEventListener("click", () => {
            if (page < Math.ceil(entries.length / PAGE_SIZE) - 1) { page++; renderEntries(); }
        });
        closeButton.addEventListener("click", () => dialog.close());
        dialog.addEventListener("click", (event) => { if (event.target === dialog) dialog.close(); });

        // 让更新详情窗像桌面窗口一样，可从标题栏拖动。
        const dragHandle = dialog?.querySelector(".changelog-dialog-head");
        if (dialog && dragHandle) {
            let dragState = null;

            const clampDialogPosition = (left, top) => {
                const maxLeft = Math.max(0, window.innerWidth - dialog.offsetWidth);
                const maxTop = Math.max(0, window.innerHeight - dialog.offsetHeight);
                return {
                    left: Math.min(Math.max(0, left), maxLeft),
                    top: Math.min(Math.max(0, top), maxTop)
                };
            };

            const stopDragging = (event) => {
                if (!dragState || (event && event.pointerId !== dragState.pointerId)) return;
                dragState = null;
                dialog.classList.remove("is-dragging");
            };

            dragHandle.addEventListener("pointerdown", (event) => {
                if (!dialog.open || event.button !== 0 || event.target.closest("button, a")) return;
                const rect = dialog.getBoundingClientRect();
                const position = clampDialogPosition(rect.left, rect.top);
                dialog.style.left = `${position.left}px`;
                dialog.style.top = `${position.top}px`;
                dialog.style.transform = "none";
                dragState = {
                    pointerId: event.pointerId,
                    offsetX: event.clientX - position.left,
                    offsetY: event.clientY - position.top
                };
                dialog.classList.add("is-dragging");
                if (dragHandle.setPointerCapture) dragHandle.setPointerCapture(event.pointerId);
                event.preventDefault();
            });

            dragHandle.addEventListener("pointermove", (event) => {
                if (!dragState || event.pointerId !== dragState.pointerId) return;
                const position = clampDialogPosition(
                    event.clientX - dragState.offsetX,
                    event.clientY - dragState.offsetY
                );
                dialog.style.left = `${position.left}px`;
                dialog.style.top = `${position.top}px`;
            });

            dragHandle.addEventListener("pointerup", stopDragging);
            dragHandle.addEventListener("pointercancel", stopDragging);
            dragHandle.addEventListener("lostpointercapture", stopDragging);
            dialog.addEventListener("close", () => stopDragging());
            window.addEventListener("resize", () => {
                if (!dialog.open || dialog.style.transform !== "none") return;
                const rect = dialog.getBoundingClientRect();
                const position = clampDialogPosition(rect.left, rect.top);
                dialog.style.left = `${position.left}px`;
                dialog.style.top = `${position.top}px`;
            });

            // 双击标题栏可将窗口恢复到屏幕中央。
            dragHandle.addEventListener("dblclick", (event) => {
                if (event.target.closest("button, a")) return;
                dialog.style.left = "50%";
                dialog.style.top = "50%";
                dialog.style.transform = "translate(-50%, -50%)";
            });
        }

        (async () => {
            try {
                const response = await fetchFresh(INDEX_URL);
                if (!response.ok) throw new Error(`HTTP ${response.status}`);
                const data = await response.json();
                entries = Array.isArray(data.entries) ? data.entries.filter(item =>
                    item && /^\d{4}\.\d{2}\.\d{2}$/.test(item.date || "") && /^[\w.-]+\.md$/.test(item.file || "")
                ) : [];
                entries.sort((a, b) => b.date.localeCompare(a.date));
                if (countNode) countNode.textContent = `共 ${entries.length} 条版本记录`;
                renderEntries();
            } catch (error) {
                console.error("版本更新索引读取失败：", error);
                listNode.textContent = "版本更新记录暂时无法读取，请稍后刷新页面。";
            }
        })();
    }

    document.addEventListener("DOMContentLoaded", () => {
        syncLatestVersion();
        initChangelog();
    });
})();
