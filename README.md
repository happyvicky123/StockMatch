# StockMatch

Voice-first delivery checks for kirana shops in Tamil Nadu. The sample order includes milk, biscuits, rice, sugar, eggs, and soap.

## Run locally with Docker Compose

1. Install and open [Docker Desktop](https://docs.docker.com/desktop/). On Windows, select the **WSL 2** backend. If WSL is missing, run `wsl --install --no-distribution` in Administrator PowerShell, then restart Windows if prompted. Wait for the Docker engine to start. On Linux, [Docker Engine with the Compose plugin](https://docs.docker.com/compose/install/linux/) also works.
2. Clone this repository or download and extract its ZIP. Open a terminal **in the folder containing both `Dockerfile` and `docker-compose.yml`**. In the StockMatch ZIP, this is the extracted `StockMatch` folder.
3. Run these commands from that folder.

```sh
docker compose version
docker info
docker compose up --build -d
docker compose ps
```

The first build needs internet access to pull the Node base image. The `stockmatch` service should show as **Up** with host port **8080** published. Open [http://localhost:8080](http://localhost:8080) in Chrome. The page should show the sample order and ask for the milk count. App startup and typed testing need no API keys or account.

For a quick smoke test, enter `பால் எட்டு பாக்கெட் வந்திருக்கு` in **What arrived?** and select **Apply typed update**. The Milk row should show **Received 8** and **Missing 2**. Select **Reset order** before starting the full demo below.

### Troubleshooting

| Symptom | What to do |
| --- | --- |
| `docker` is not recognized | Open a new terminal after installation. On Windows, if the CLI is still missing from PATH, use the full path to `docker.exe`. A per-user installation typically puts it at `%LOCALAPPDATA%\Programs\DockerDesktop\resources\bin\docker.exe`. |
| Cannot connect to the Docker daemon, or access is denied | Open Docker Desktop and wait for the engine. On Windows, run the commands from a regular PowerShell window opened under the same Windows account as Docker Desktop. Run `docker info` again before building. |
| No configuration file provided | Change to the folder containing `docker-compose.yml` before running Compose. |
| Port 8080 is already in use | Stop the existing server on port 8080, or change `8080:8080` to `8081:8080` in `docker-compose.yml`, rerun the build command, and open [http://localhost:8081](http://localhost:8081). |
| The page does not load after startup | From the project folder, run `docker compose ps -a` and `docker compose logs --tail=50 stockmatch` to check the container status and startup errors. |

Stop and remove the demo container with `docker compose down` from the same folder.

To run without Docker, install Node.js 22 or later and run `node server.mjs` from the same folder. On Windows, **Start StockMatch.cmd** starts the local server and opens the browser.

## Demo

Use **Edit order** in the order summary to set ordered quantities for the six items. Saving recalculates shortages and extras against the current received counts. If you change a confirmed order, confirm it again to generate a fresh supplier draft. Reset or reload restores the sample order.

1. For the primary voice demo, install and open [Wispr Flow](https://wisprflow.ai/) on the computer running the browser. Select **Start delivery check**, focus **What arrived?**, hold your configured Flow shortcut (Ctrl + Win in the Windows demo), and say “பால் ஒன்பது packet வந்திருக்கு.” Release the shortcut. StockMatch automatically applies the pasted transcript. You can test the same demo by typing each line and selecting **Apply typed update**.
2. Dictate “பால் எட்டு தான்.” The milk received count changes from nine to eight. Dictate “பிஸ்கட் அஞ்சு பாக்ஸ் வந்துச்சு,” then “பிஸ்கட் damage” as a separate turn. After the app asks how many, dictate “ஒன்னு.”
3. Dictate the remaining counts, “அரிசி அஞ்சு. சீனி ஆறு. முட்டை பத்து. சோப்பு அஞ்சு.” The demo recap reports two missing milk packets, one damaged biscuit box, and one extra sugar packet. Dictate “சரி” to create the draft.
4. Review the draft. **Copy draft** copies it and **Open WhatsApp** opens a share screen. The shopkeeper selects the recipient and sends it.

## Voice dependencies and fallback

Wispr Flow is the primary dictation input. Its desktop app inserts the transcript into the focused field. StockMatch automatically applies pasted transcripts. If Wispr Flow is unavailable, type in the same field and use **Apply typed update**, or open **Use browser microphone instead**. The browser option uses Chrome Web Speech with `ta-IN` and may require internet access. Playback uses fourteen bundled StockMatch audio clips. The fixed sample summary plays only when its discrepancies match the order. Other replies appear as text unless dynamic playback is configured. The demo order resets on refresh.

For optional dynamic StockMatch audio, save the approved voice in ElevenLabs and set `ELEVENLABS_VOICE_ID` and `ELEVENLABS_API_KEY` in the local terminal environment before running `node server.mjs`. Alternatively, copy `.env.example` to `.env`, fill in the values, and run `node --env-file=.env server.mjs`. Open the localhost URL printed by the server. The API key stays server-side. Only the app-generated reply is sent to ElevenLabs, whose API meters synthesis by character. With credentials configured, the server binds to loopback. The bundled demo and Docker Compose startup work without credentials or a `.env` file.

## Checks

Run `node --test` to test transcript processing. Before recording the demo, run the Docker command from a fresh clone and speak the three lines on the exact browser and device you’ll use for recording.

Round 2 submission requires a public GitHub repository, a public or unlisted YouTube demo of up to three minutes, and a text-readable pitch deck PDF. A hosted link is optional. Review the organizer’s rules on authorship and original code before submitting AI-assisted work.

## Spoken Tamil vocabulary

The product catalog in `public/parser.mjs` supplies the order rows and parser vocabulary. Each entry has a label, ordered quantity, unit, exact aliases, and optional Tamil stems. Shared endings cover forms such as `பிஸ்கட்டுலயும்` and `சீனியிலிருந்து`. Recognition is restricted to known aliases and stems. Chrome supplies the transcript, so accents and background noise can still affect what text reaches the parser.

| Product | New examples |
| --- | --- |
| Milk | பால்பாக்கெட்டுகள், மில்க்பாக்கெட், palu |
| Biscuit | பிஸ்கட்ஸ், பிஸ்கெட்ஸ், பிஸ்கட்டுகள், பிஸ்கெட்டுகள், பிஸ்கட்பாக்ஸ், பிஸ்கெட்பாக்ஸ், பிஸ்கட்டுலயும் |
| Rice | அரிசீ, ரைஸ், அரிசிமூட்டை, அரிசிமூட்டைகள், ரைஸ்பேக் |
| Sugar | ஷுகர், சீனிப்பாக்கெட், சீனிபாக்கெட், சக்கரைப்பாக்கெட், sakkara, சீனியிலிருந்து |
| Eggs | கோழிமுட்டை, கோழிமுட்டைகள், mutta, எக், முட்டைங்கள்ல |
| Soap | சோப்புக்கட்டிகள், சோப்புகள், சோப்ஸ், sopu, soaps, சோப்புக்கட்டியில |

Quantity examples include ஒரே, ஒண்ணே, ஆறே, ஏழே, ஒம்பதே, பத்னொன்னு, பன்னெணு, பதினாலே, தொன்னூறு, இருவத்திநாலு, முப்பத்தி ரெண்டு, and நாப்பத்திஅஞ்சு. Arrival and damage examples include வந்துட்டுது, கிடைச்சிருச்சு, வரவே இல்ல, டேமேஜாயிடுச்சு, ஒடைஞ்சிடுச்சு, உடைஞ்சிருச்சு, கிழிஞ்சிருச்சு, கிழிஞ்சுபோச்சு, கசிஞ்சு, கசிஞ்சிடுச்சு, லீக்காகுது, லீக்கானது, நசுங்கிப்போச்சு, நசுங்கி, பிஞ்சு, and சேதமாயிருக்கு.

To add another item, add its catalog entry, bundle a matching `pending-` clip for that product key, and test a representative transcript. Candidate aliases to validate with shopkeepers include துவரம்பருப்பு/துவரம் பருப்பு, உளுத்தம்பருப்பு/உளுந்து, கடலைப்பருப்பு/கடலப்பருப்பு, கோதுமைமாவு/ஆட்டா, மைதாமாவு/மைதா, ரவை/ரவா, உப்பு/சால்ட், டீத்தூள்/தேயிலைத்தூள், காப்பித்தூள்/காபித்தூள், சேமியா/செமியா, வெல்லம்/வெல்லக்கட்டி, and கடலைமாவு/பேசன். These candidates are for future order items.
