// ==========================================================================
// STATE MANAGEMENT & CORE CONFIGURATION
// ==========================================================================
let currentPromptName = "";
let generatedPromptCache = "";
let activeView = "workspace";

// App Setup Initialization
document.addEventListener("DOMContentLoaded", () => {
    initNavigation();
    initFormInteractions();
    initSettingsModal();
    
    // Safety verification check before drawing dashboard assets
    if (typeof renderLibraryGrid === "function" && document.getElementById("library-grid")) {
        renderLibraryGrid();
    }
});

// ==========================================================================
// SYSTEM NAVIGATION ENGINE
// ==========================================================================
function initNavigation() {
    const workspaceBtn = document.getElementById("nav-workspace-btn");
    const libraryBtn = document.getElementById("nav-library-btn");
    const workspaceView = document.getElementById("workspace-view");
    const libraryView = document.getElementById("library-view");

    workspaceBtn.addEventListener("click", () => {
        activeView = "workspace";
        workspaceBtn.classList.add("active");
        libraryBtn.classList.remove("active");
        workspaceView.classList.add("active");
        libraryView.classList.remove("active");
    });

    libraryBtn.addEventListener("click", () => {
        activeView = "library";
        libraryBtn.classList.add("active");
        workspaceBtn.classList.remove("active");
        libraryView.classList.add("active");
        workspaceView.classList.remove("active");
        renderLibraryGrid(); // Refresh assets display on page view toggle
    });
}

// ==========================================================================
// FORM MANAGEMENT & AI GENERATION PROMPT ENGINE
// ==========================================================================
function initFormInteractions() {
    const startBtn = document.getElementById("start-framework-btn");
    const nameInput = document.getElementById("prompt-name-input");
    const startupBox = document.getElementById("startup-box");
    const costarContainer = document.getElementById("costar-form-container");
    const displayName = document.getElementById("display-prompt-name");
    const backBtn = document.getElementById("back-to-startup");
    const generateBtn = document.getElementById("generate-prompt-btn");
    const saveBtn = document.getElementById("save-prompt-btn");

    // Phase 1 Transition: Set prompt asset target identity
    startBtn.addEventListener("click", () => {
        const nameVal = nameInput.value.trim();
        if (!nameVal) {
            alert("Please provide a name structural tag for this asset architecture before proceeding.");
            return;
        }
        currentPromptName = nameVal;
        displayName.textContent = `Prompt Template: ${currentPromptName}`;
        
        startupBox.classList.add("hidden");
        costarContainer.classList.remove("hidden");
    });

    // Support keyboard Enter key execution on startup
    nameInput.addEventListener("keypress", (e) => {
        if (e.key === "Enter") startBtn.click();
    });

    // Roll back to structural naming phase
    backBtn.addEventListener("click", () => {
        startupBox.classList.remove("hidden");
        costarContainer.classList.add("hidden");
        resetFormInputs();
    });

    // Main API Execution trigger
    generateBtn.addEventListener("click", async () => {
        const objective = document.getElementById("field-objective").value.trim();
        if (!objective) {
            alert("The 'Objective / Task' framework factor is strictly required to layout code structures.");
            return;
        }

        // Pull credential validation
        const apiKey = localStorage.getItem("pf_api_key");
        if (!apiKey) {
            alert("Secure API Token target missing. Open your Settings dashboard icon in top right navigation row to set up credentials.");
            openSettingsModal();
            return;
        }

        setGenerationStatus("processing", "Running System Engineering Models...");
        generateBtn.disabled = true;

        // Collect framework values
        const payloadData = {
            context: document.getElementById("field-context").value.trim(),
            objective: objective,
            style: document.getElementById("field-style").value.trim(),
            tone: document.getElementById("field-tone").value.trim(),
            audience: document.getElementById("field-audience").value.trim(),
            response: document.getElementById("field-response").value.trim()
        };

        try {
            const promptResult = await executeGeminiCall(apiKey, payloadData);
            
            // Render Result to preview block text sector
            generatedPromptCache = promptResult;
            const outputArea = document.getElementById("compiled-output-text");
            outputArea.value = generatedPromptCache;
            
            // Open Zone & Enable Commits
            document.getElementById("generation-preview-zone").classList.remove("hidden");
            setGenerationStatus("complete", "Architecture Synthesis Terminated Successfully.");
            saveBtn.disabled = false;
        } catch (error) {
            console.error(error);
            setGenerationStatus("processing", "Engine Error Processing Pipeline.");
            alert(`API Transaction Interrupted: ${error.message}`);
        } finally {
            generateBtn.disabled = false;
        }
    });

    // Save final artifact pipeline configuration
    saveBtn.addEventListener("click", () => {
        if (!generatedPromptCache) return;

        const record = {
            id: "asset_" + Date.now(),
            name: currentPromptName,
            created_at: new Date().toLocaleDateString("en-SG", { day: 'numeric', month: 'short', year: 'numeric' }),
            raw_inputs: {
                context: document.getElementById("field-context").value.trim(),
                objective: document.getElementById("field-objective").value.trim(),
                style: document.getElementById("field-style").value.trim(),
                tone: document.getElementById("field-tone").value.trim(),
                audience: document.getElementById("field-audience").value.trim(),
                response: document.getElementById("field-response").value.trim()
            },
            generated_prompt: generatedPromptCache
        };

        saveAssetToLibrary(record);
        alert("Macro asset committed successfully into local library matrix.");
        
        // FIXED: Force the library to synchronize and render layout elements instantly
        renderLibraryGrid();
        
        // Reset Workspace UI View
        resetFormInputs();
        startupBox.classList.remove("hidden");
        costarContainer.classList.add("hidden");
        nameInput.value = "";
    });
}

// Utility statuses protecting against null DOM elements
function setGenerationStatus(type, message) {
    const statusText = document.getElementById("status-text");
    if (!statusText) return;
    statusText.textContent = message;
    statusText.className = `status-indicator ${type}`;
}

function resetFormInputs() {
    document.getElementById("costar-form").reset();
    document.getElementById("compiled-output-text").value = "";
    document.getElementById("generation-preview-zone").classList.add("hidden");
    document.getElementById("save-prompt-btn").disabled = true;
    generatedPromptCache = "";
}

// ==========================================================================
// CLIENT EDGE BRING-YOUR-OWN-KEY API INTEGRATION (GOOGLE GEMINI / OPENAI)
// ==========================================================================
async function executeGeminiCall(apiKey, fields) {
    const provider = localStorage.getItem("pf_api_provider") || "gemini";
    
    // BUILD HIGH-PERFORMANCE MASTER SYSTEM METADATA META-PROMPT ENGINE
    const systemInstruction = `You are a Principal AI Architect and Prompt Engineer utilizing the industry elite COSTAR framework. Your design objective is to capture messy human context parameters and transform them structurally into pristine, isolated system prompts that extract maximum alignment from Large Language Models.

Construct a structural engineered prompt utilizing Markdown containing structural indicators matching components like context parameters, constraints, execution instructions, personas, and targets. Do not output conversational preamble, pleasantries, metadata explanation blocks or wrapping advice. Output exclusively the pristine, optimized macro prompt block that the user can immediately paste.`;

    const dynamicUserBody = `Structure an elite macro system-prompt block based on these localized input metrics provided inside the COSTAR interface matrix below:

---
[CONTEXT]
${fields.context || "No foundational context provided."}

[OBJECTIVE]
${fields.objective}

[STYLE / PERSONA]
${fields.style || "Adopt an expert technical agent standard tone."}

[TONE]
${fields.tone || "Highly objective, crisp, and clean logical flow."}

[TARGET AUDIENCE]
${fields.audience || "General standard system execution interfaces."}

[RESPONSE FORMAT & CONSTRAINTS]
${fields.response || "Return modular outputs styled with semantic clear Markdown headers."}
---`;

    // DETAILED API COMPATIBILITY DISPATCH LAYER
    if (provider === "gemini") {
        // FIXED: Targets the updated stable production v1 endpoint mapping directly to gemini-2.5-flash
        const endpoint = `https://generativelanguage.googleapis.com/v1/models/gemini-2.5-flash:generateContent?key=${apiKey}`;
        
        const response = await fetch(endpoint, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
                contents: [{
                    parts: [{ text: systemInstruction + "\n\n" + dynamicUserBody }]
                }],
                generationConfig: {
                    temperature: 0.2 // Lower variance to optimize deterministic formatting rules
                }
            })
        });

        if (!response.ok) {
            const errorPayload = await response.json().catch(() => ({}));
            throw new Error(errorPayload?.error?.message || `HTTP Status Error ${response.status}`);
        }

        const data = await response.json();
        return data.candidates[0].content.parts[0].text;
    } else {
        // Alternate route backup framework mapping to standard OpenAI interfaces
        const endpoint = `https://api.openai.com/v1/chat/completions`;
        const response = await fetch(endpoint, {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                "Authorization": `Bearer ${apiKey}`
            },
            body: JSON.stringify({
                model: "gpt-4o-mini",
                messages: [
                    { role: "system", content: systemInstruction },
                    { role: "user", content: dynamicUserBody }
                ],
                temperature: 0.2
            })
        });

        if (!response.ok) {
            const errorPayload = await response.json().catch(() => ({}));
            throw new Error(errorPayload?.error?.message || `HTTP Status Error ${response.status}`);
        }

        const data = await response.json();
        return data.choices[0].message.content;
    }
}

// ==========================================================================
// LOCAL STORAGE SYSTEM (THE ASSET DATABASE DATABASE)
// ==========================================================================
function saveAssetToLibrary(assetRecord) {
    let assets = JSON.parse(localStorage.getItem("pf_assets")) || [];
    assets.unshift(assetRecord); // Put the newest template box first
    localStorage.setItem("pf_assets", JSON.stringify(assets));
}

function getAssetsFromLibrary() {
    return JSON.parse(localStorage.getItem("pf_assets")) || [];
}

function deleteAssetFromLibrary(id, event) {
    if (event) event.stopPropagation(); // Avoid triggering open card modal layout toggle
    if (!confirm("Are you certain you want to destroy this macro structural asset model?")) return;
    
    let assets = getAssetsFromLibrary();
    assets = assets.filter(item => item.id !== id);
    localStorage.setItem("pf_assets", JSON.stringify(assets));
    renderLibraryGrid();
}

// ==========================================================================
// LIBRARY GRID BLOCK CARD RENDERING
// ==========================================================================
function renderLibraryGrid() {
    const grid = document.getElementById("library-grid");
    if (!grid) return;
    
    const assets = getAssetsFromLibrary();

    if (assets.length === 0) {
        grid.innerHTML = `
            <div class="empty-state">
                <p>No active assets found. Initialize framework structures inside your main workspace setup.</p>
            </div>`;
        return;
    }

    grid.innerHTML = assets.map(asset => `
        <div class="prompt-card" onclick="openDetailsDrawer('${asset.id}')">
            <div>
                <h3>${escapeHTML(asset.name)}</h3>
            </div>
            <div class="card-meta">
                <span>${asset.created_at}</span>
                <button class="text-link-btn" style="color: var(--danger)" onclick="deleteAssetFromLibrary('${asset.id}', event)">Delete</button>
            </div>
        </div>
    `).join("");
}

// ==========================================================================
// DRAWER DISPLAY CONTROL FOR THE BLOCK-STYLE ASSETS
// ==========================================================================
function openDetailsDrawer(id) {
    const assets = getAssetsFromLibrary();
    const asset = assets.find(item => item.id === id);
    if (!asset) return;

    document.getElementById("modal-view-title").textContent = asset.name;
    document.getElementById("modal-compiled-prompt").value = asset.generated_prompt;

    // Compile Audit History Grid Mapping UI Layout
    const historyContainer = document.getElementById("modal-costar-history");
    const labels = {
        context: "C - Context Background",
        objective: "O - Objective / Task Target",
        style: "S - Style & Identity Persona",
        tone: "T - Tone / Vibe Delivery",
        audience: "A - Target Audience Demographics",
        response: "R - Response Matrix Output Constraints"
    };

    let historyHTML = "";
    for (const [key, labelText] of Object.entries(labels)) {
        const value = asset.raw_inputs[key];
        if (value) {
            historyHTML += `
                <div class="audit-item">
                    <div class="audit-label">${labelText}</div>
                    <div class="audit-val">${escapeHTML(value)}</div>
                </div>`;
        }
    }
    historyContainer.innerHTML = historyHTML || `<p class="subtitle">No structural metadata traces exist.</p>`;

    // Configure Floating Clipboard Button Action Handler
    const copyBtn = document.getElementById("modal-copy-btn");
    copyBtn.textContent = "Copy Dynamic Prompt";
    copyBtn.onclick = () => {
        navigator.clipboard.writeText(asset.generated_prompt).then(() => {
            copyBtn.textContent = "Copied to Clipboard!";
            setTimeout(() => copyBtn.textContent = "Copy Dynamic Prompt", 2000);
        });
    };

    document.getElementById("details-modal").classList.remove("hidden");
}

// ==========================================================================
// OVERLAY MODAL SETTINGS PREPARATION ENGINE
// ==========================================================================
function initSettingsModal() {
    const openBtn = document.getElementById("nav-settings-btn");
    const closeBtn = document.getElementById("close-settings-btn");
    const saveSettingsBtn = document.getElementById("save-settings-btn");
    const modal = document.getElementById("settings-modal");
    
    if (openBtn && modal) {
        openBtn.addEventListener("click", openSettingsModal);
    }
    
    if (closeBtn && modal) {
        closeBtn.addEventListener("click", () => modal.classList.add("hidden"));
    }
    
    if (modal) {
        modal.addEventListener("click", (e) => {
            if (e.target === modal) modal.classList.add("hidden");
        });
    }

    if (saveSettingsBtn) {
        saveSettingsBtn.addEventListener("click", () => {
            const providerSelect = document.getElementById("api-provider-select");
            const keyInput = document.getElementById("api-key-input");
            if (providerSelect && keyInput) {
                localStorage.setItem("pf_api_provider", providerSelect.value);
                localStorage.setItem("pf_api_key", keyInput.value.trim());
                alert("Local hardware network credential variables saved successfully.");
                if (modal) modal.classList.add("hidden");
            }
        });
    }

    // Safe Hook for Closing Details Modal
    const closeDetailsBtn = document.getElementById("close-details-btn");
    const detailsModal = document.getElementById("details-modal");
    
    if (closeDetailsBtn && detailsModal) {
        closeDetailsBtn.addEventListener("click", () => {
            detailsModal.classList.add("hidden");
        });
    }
    
    if (detailsModal) {
        detailsModal.addEventListener("click", (e) => {
            if (e.target === detailsModal) {
                detailsModal.classList.add("hidden");
            }
        });
    }
}

function openSettingsModal() {
    const providerSelect = document.getElementById("api-provider-select");
    const keyInput = document.getElementById("api-key-input");
    const modal = document.getElementById("settings-modal");

    if (!providerSelect || !keyInput || !modal) return;

    providerSelect.value = localStorage.getItem("pf_api_provider") || "gemini";
    const currentKey = localStorage.getItem("pf_api_key") || "";
    keyInput.value = currentKey;
    
    // Non-crashing visual badge status checker generator
    let statusBadge = document.getElementById("api-status-badge");
    if (!statusBadge) {
        statusBadge = document.createElement("div");
        statusBadge.id = "api-status-badge";
        statusBadge.style.fontFamily = "var(--font-mono)";
        statusBadge.style.fontSize = "0.8rem";
        statusBadge.style.marginTop = "0.5rem";
        keyInput.parentNode.appendChild(statusBadge);
    }

    if (currentKey) {
        statusBadge.textContent = "✓ API Key loaded from browser memory.";
        statusBadge.style.color = "var(--success)";
    } else {
        statusBadge.textContent = "⚠ No API key found. Please input your key.";
        statusBadge.style.color = "var(--danger)";
    }
    
    modal.classList.remove("hidden");
}

// XSS Sanitizer Escaping function to keep layouts safe from input scripts injected in text fields
function escapeHTML(str) {
    return str.replace(/[&<>'"]/g, 
        tag => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', "'": '&#39;', '"': '&quot;' }[tag] || tag)
    );
}
