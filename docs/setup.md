# Lab 0: Setup (do this before Day 1)

**Goal:** Have every account and key ready so that no lab time is lost on setup.
**Time:** 30 minutes

!!! abstract "Your checklist before Monday 30 Nov"
    Tick each box below as you complete its step. Your progress is saved in this browser.

    - Google account signed in to Colab
    - GitHub repo `ai-bootcamp-vnrvjiet` created
    - Groq API key saved in Colab Secrets as `GROQ_API_KEY`
    - Hugging Face token saved in Colab Secrets as `HF_TOKEN`
    - Verification cell prints `Setup complete`
    - Joined the class group

    {{ community }}

---

## Step 1: Google account and Colab

1. Sign in to a Google account and open <https://colab.research.google.com>.
2. Click **New notebook**. Rename it `00-setup-check.ipynb`.
3. Run this in the first cell:

```python
import sys, platform
print(sys.version)
print(platform.platform())
```

✅ **Checkpoint:** You see a Python version of 3.10 or higher.

## Step 2: GitHub account and portfolio repo

1. Create or sign in to an account at <https://github.com>.
2. Click **New repository** and use these settings:
   - Name: `ai-bootcamp-vnrvjiet`
   - Visibility: Public
   - Tick **Add a README**
3. Inside the repo, create these folders: `day-1/`, `day-2/`, `day-3/`, `day-4/`, `day-5/`, `hackathon/`. A quick way: **Add file → Create new file**, type `day-1/README.md`, and commit.
4. In Colab, **File → Save a copy in GitHub** lets you push any notebook straight into this repo.

✅ **Checkpoint:** Your repo URL `https://github.com/<you>/ai-bootcamp-vnrvjiet` opens.

## Step 3: Groq API key (the free LLM we use on Days 4–5)

1. Go to <https://console.groq.com>, sign in with Google, and open **API Keys → Create API Key**.
2. Copy the key. It starts with `gsk_`.
3. In Colab, click the 🔑 **Secrets** icon in the left sidebar, then **Add new secret**:
   - Name: `GROQ_API_KEY`
   - Value: your key
   - Turn **Notebook access** on.

## Step 4: Hugging Face account and token

1. Sign up at <https://huggingface.co>.
2. Go to **Settings → Access Tokens → Create new token** and choose type **Read**.
3. Add it to Colab Secrets as `HF_TOKEN` and turn **Notebook access** on.

## Step 5: Verify everything

Paste this into a cell and run it:

```python
from google.colab import userdata
import os

os.environ["GROQ_API_KEY"] = userdata.get("GROQ_API_KEY")
os.environ["HF_TOKEN"] = userdata.get("HF_TOKEN")

!pip install -q groq

from groq import Groq
client = Groq()
resp = client.chat.completions.create(
    model="llama-3.3-70b-versatile",
    messages=[{"role": "user", "content": "Say 'Setup complete' and nothing else."}],
)
print(resp.choices[0].message.content)
```

✅ **Checkpoint:** The output is `Setup complete`.

## Step 6: Join the class channel

Join the bootcamp WhatsApp or Discord group (the link is on the microsite home page). Post your GitHub repo link there.

---

### Troubleshooting

| Problem | Fix |
|---|---|
| `SecretNotFoundError` | The secret name must match exactly, and **Notebook access** must be on. |
| `401 Invalid API Key` | Copy the key again. There may be a trailing space. |
| `model_decommissioned` | Groq retires models from time to time. Pick a current model from <https://console.groq.com/docs/models> and update `MODEL` in each lab. |
| Colab says "GPU not available" | Free GPU quota is used up. Wait a few hours, or use CPU and reduce dataset sizes as noted in each lab. |
