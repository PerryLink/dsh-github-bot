# dsh-github-bot

[![npm](https://img.shields.io/npm/v/dsh-github-bot?style=flat-square&labelColor=2B3245&color=CB3837)](https://www.npmjs.com/package/dsh-github-bot)
[![CI](https://img.shields.io/github/actions/workflow/status/PerryLink/dsh-github-bot/ci.yml?branch=main&label=CI&style=flat-square&labelColor=2B3245)](https://github.com/PerryLink/dsh-github-bot/actions/workflows/ci.yml)
[![License](https://img.shields.io/badge/license-Apache--2.0-3366CC?style=flat-square&labelColor=2B3245)](LICENSE)
[![npm downloads](https://img.shields.io/npm/dm/dsh-github-bot?style=flat-square&labelColor=2B3245&color=CB3837)](https://www.npmjs.com/package/dsh-github-bot)
[![dshfind](https://dshfind.com/api/badge/PerryLink/dsh-github-bot?metric=downloads)](https://dshfind.com/plugins/PerryLink/dsh-github-bot?ref=badge)

**अपने एजेंट को GitHub PR, समीक्षा, Issue और CI संभालने दें — हर लेखन मानव अनुमोदन की प्रतीक्षा करता है और टोकन कभी लॉग में नहीं जाते।**
*让 agent 直接处理 GitHub 的 PR、审查、Issue 与 CI——每个写操作先拿人类批准，token 永不落日志。*

<!-- automd:compat -->
DSH `>=0.4.0-rc.1 <0.5.0-0` (सत्यापित `v0.4.0-rc.1`) · Node `>=24.9.0 <25 || >=26.13.1` · Apache-2.0 · सामुदायिक प्लगइन, DeepSeek से संबद्ध नहीं · [简体中文](README.md) | [English](README.en.md) | [Español](README.es.md) | [Português](README.pt.md) | हिन्दी
<!-- /automd:compat -->

<!-- automd:npm-downloads -->
> npm कुल डाउनलोड: **5,098** (2026-11-02 से 2026-12-21, [आधिकारिक API](https://api.npmjs.org/downloads/point/2026-11-02:2026-12-21/dsh-github-bot); npm आधिकारिक गणना, CI/मिरर/बॉट सहित)
<!-- /automd:npm-downloads -->

```sh
dsh plugin --profile web add dsh-github-bot
```

![dsh-github-bot approval lifecycle diagram showing create, review, update, and merge stages gated behind tools/pre-execute human approval with per-operation token resolution and 429 retry](docs/assets/dsh-github-bot-hero-en-light.webp)

## अवलोकन

`dsh-github-bot` DeepSeek Harness में संपूर्ण GitHub वर्कफ़्लो लाता है: पठन टूल (रिपो मेटाडेटा, फ़ाइलें, PR डिफ़, टिप्पणियाँ, CI जाँच, खोज) तुरंत काम करते हैं, जबकि हर लेखन टूल (PR बनाना/अपडेट/मर्ज करना, समीक्षा पोस्ट करना, Issue खोलना/टिप्पणी/बंद करना, CI चलाना) `ctx.approval` (`ask` डिफ़ॉल्ट, उत्तरदाता के बिना फ़ेल-क्लोज़्ड) से होकर गुजरता है। समीक्षाएँ डिफ़ॉल्ट रूप से निश्चित स्थैतिक विश्लेषक (शून्य टोकन) का उपयोग करती हैं, साथ ही GitHub Actions कम्पोज़िट एक्शन (`action.yml`), पोलिंग समीक्षा बॉट और स्टेटस-चेक गेट शामिल हैं।

![Animated terminal capture of a real dsh-github-bot test run](docs/assets/dsh-github-bot-demo.gif)

> **नोट:** npm पैकेज का नाम `dsh-github-bot` है (पूर्व में `@perrylink/dsh-github`, अब संग्रहीत); केवल `dsh-github` एक असंबद्ध प्रोजेक्ट है।

## त्वरित शुरुआत

```sh
# 1. इंस्टॉल करें (एक चुनें)
dsh plugin --profile web add dsh-github-bot
# या git चैनल: dsh plugin --profile web add github:PerryLink/dsh-github-bot
# या स्थानीय टारबॉल: dsh plugin --profile web add ./dsh-github-bot-<version>.tgz

# 2. GitHub टोकन प्रदान करें (tokenSource: auto credentials -> env -> gh क्रम से खोजता है)
export GITHUB_TOKEN=ghp_...
# अनुशंसित: $DSH_HOME/.credentials.yaml में सहेजें, या gh auth login से साइन इन करें

# 3. माउंट सत्यापित करें
dsh --profile web --dump-config | grep -A3 'id: dsh-github-bot'
# Windows PowerShell
dsh --profile web --dump-config | Select-String 'id: dsh-github-bot'
```

> **सुझाव:** कैटलॉग स्रोत `https://perrylink-dsh-catalog.perrylink.workers.dev/catalog-source.json` के माध्यम से DSH Desktop Market में भी उपलब्ध है। `dsh plugin --profile web remove dsh-github-bot` से हटाएँ।

### अनुमतियाँ, नेटवर्क और लागत एक नज़र में

| मद | विवरण |
|---|---|
| **स्थानीय अनुमतियाँ** | `network:outbound`, `filesystem:write` (`ci.reportDir` के अंतर्गत CI मोड रिपोर्ट आउटपुट); सभी लेखन `ctx.approval` के माध्यम से फ़ेल-क्लोज़्ड होते हैं |
| **मॉडल और संदर्भ** | डिफ़ॉल्ट `reviewMode: "static"` शून्य LLM कॉल का उपयोग करता है; `reviewMode: "model"` केवल चुने जाने पर होस्ट `subagents` कॉल करता है |
| **बाहरी कॉल और लागत** | `Free` (`Retry-After` 429 बैकऑफ़ के साथ `api.github.com` या GitHub Enterprise के विरुद्ध आपके GitHub टोकन का उपयोग करता है) |
| **अनइंस्टॉल** | `dsh plugin --profile web remove dsh-github-bot` |

## मुख्य क्षमताएँ

- **15 GitHub टूल**: पूर्ण PR जीवनचक्र (`pr_create`, `pr_update`, `pr_merge`, `gh_review`, `review_post`), Issue वर्कफ़्लो (`gh_issue`, `issue_open`, `issue_comment`, `issue_close`), रिपो/खोज/जाँच पठन (`gh_repo`, `gh_file`, `gh_search`, `gh_repo_search`, `gh_checks`), और वैकल्पिक `ci_run`।
- **4 कमांड परिवार**: `/pr create`, `/review` (start/stop/post), `/issue open`, और वैकल्पिक `/ci` (`scan`/`status`/`start`/`stop`/`run <pr>`)।
- **अनुमोदन-नियंत्रित लेखन और सीक्रेट सुरक्षा**: हर लेखन `tools/pre-execute` पर रुकता है; टोकन प्रति ऑपरेशन सीधे `Authorization` हेडर में हल होते हैं और कभी लॉग, रेंडर, इवेंट या त्रुटियों में नहीं आते।
- **बैकग्राउंड समीक्षा जॉब और CI गेट**: `/review` होस्ट के `job_list`/`job_output`/`job_kill` का उपयोग करते हुए `ctx.jobs` पर चलता है; `action.yml` न्यूनतम-विशेषाधिकार CI कम्पोज़िट एक्शन और स्टेटस-चेक गेट प्रदान करता है।

## यह कैसे काम करता है

![dsh-github-bot trust boundary diagram showing read tools passing straight to api.github.com while write tools stop at the tools/pre-execute approval gate with allowedActions, CI driver, and ctx.approval checks](docs/assets/dsh-github-bot-flow-v5-light.svg)

पठन टूल समवर्ती-सुरक्षित हैं और रद्दीकरण संकेतों का सम्मान करते हैं; लेखन टूल क्रमिक रूप से `allowedActions` अनुमति-सूची और `tools/pre-execute` अनुमोदन गेट से गुजरते हैं। स्लैश कमांड कभी सीधे नहीं लिखते — वे केवल-पठन संदर्भ जुटाते हैं और एजेंट को गेटेड टूल चलाने के लिए कहते हैं।

## कमांड, टूल और UI

### टूल और कमांड सतह

| सतह | प्रकार | विवरण |
|---|---|---|
| `pr_create` / `pr_update` / `pr_merge` | टूल (लेखन) | PR बनाएँ, अपडेट करें (शीर्षक/विवरण/स्थिति/बेस) और मर्ज करें (वैकल्पिक ब्रांच विलोपन) |
| `gh_review` / `review_post` | टूल (पठन/लेखन) | PR डिफ़/टिप्पणियाँ/CI/स्थैतिक निष्कर्ष पढ़ें; सारांश या पंक्ति-स्तरीय समीक्षा टिप्पणियाँ पोस्ट करें |
| `gh_issue` / `issue_open` / `issue_comment` / `issue_close` | टूल (पठन/लेखन) | Issue सूचीबद्ध करें, खोलें, टिप्पणी करें और बंद करें |
| `gh_search` / `gh_repo` / `gh_file` / `gh_repo_search` / `gh_checks` | टूल (पठन) | Issue/PR खोजें, रिपो मेटाडेटा/फ़ाइलें पढ़ें, GraphQL रिपो खोज और PR स्टेटस जाँच |
| `ci_run` | टूल (लेखन) | `ci.enabled` सत्य होने पर सक्षम वन-शॉट CI समीक्षा टूल |
| `/pr create` · `/review` · `/issue open` · `/ci` | कमांड | लेखन निर्देश कतारबद्ध करें या बैकग्राउंड समीक्षा जॉब व CI पोलिंग प्रबंधित करें |

### उदाहरण आउटपुट

`pr_create` (`{"title": "feat: shiny", "body": "desc"}`) कॉल करने पर:

```text
created pull request #7: https://github.com/o/r/pull/7 (main <- feat/shiny)
```

टोकन अनुपस्थित होने पर विफलता शाखा:

```json
{
  "status": "error",
  "code": "no-token",
  "message": "no GitHub token found (source: credentials/env/gh)"
}
```

## कॉन्फ़िगरेशन

सभी विकल्प Schemastery `Config` फ़ील्ड हैं; Plugins पृष्ठ का सेटिंग्स कार्ड क्रेडेंशियल की उपस्थिति दिखाता है और होस्ट क्रेडेंशियल फ़ाइल में लिखता है। सबसे सामान्य 10 कुंजियाँ नीचे हैं; सभी **25 कुंजियों** और पूर्ण पैच उदाहरण के लिए [docs/configuration.md](docs/configuration.md) देखें।

| कुंजी | डिफ़ॉल्ट | अर्थ |
|---|---|---|
| `tokenSource` | `auto` | `auto` (credentials → env → gh) या निश्चित `credentials` / `env` / `gh` |
| `tokenRef` | `GITHUB_TOKEN` | क्रेडेंशियल संदर्भ / पर्यावरण चर नाम |
| `defaultOwnerRepo` | — | अनुपस्थित होने और git origin न होने पर फ़ॉलबैक `owner/repo` |
| `autoCommit` | `false` | `/pr create` को मॉडल को पहले commit + push करने का निर्देश देने की अनुमति दें |
| `maxDiffChars` | `8000` | समीक्षा के दौरान पढ़े जाने वाले PR डिफ़ के लिए वर्ण सीमा |
| `reviewMode` | `static` | `static` (निश्चित विश्लेषक) या `model` (होस्ट `subagents` इंटरफ़ेस) |
| `allowedActions` | `8 write actions` | अनुमोदन से पहले मूल्यांकित लेखन-क्रिया अनुमति-सूची |
| `allowUnattendedFullAccess` | `false` | `never` + `danger-full-access` सेशन में प्रॉम्प्ट छोड़ें (डिफ़ॉल्ट रूप से बंद) |
| `enableWriteTools` | `true` | लेखन टूल पंजीकृत करें; केवल-पठन न्यूनतम विशेषाधिकार के लिए `false` सेट करें |
| `ci` | `{ enabled: false, … }` | CI पोलिंग समीक्षा बॉट, स्टेटस-चेक गेट और `ci_run` अनुभाग |

## सुरक्षा सीमाएँ, अनुमतियाँ और सीमाएँ

- **सर्वोत्तम उपयोग**: ऐसी टीमें और डेवलपर जो हर लेखन पर सख्त मानव अनुमोदन और शून्य टोकन रिसाव के साथ एजेंट-सहायता प्राप्त GitHub PR/Issue/CI वर्कफ़्लो चाहते हैं।
- **गैर-लक्ष्य**: कभी होस्ट अनुमोदन या सैंडबॉक्स को बाईपास नहीं करता; कभी कॉन्फ़िग, लॉग या त्रुटियों में GitHub टोकन संग्रहीत नहीं करता; कोई कस्टम सेशन इवेंट शब्दावली उत्सर्जित नहीं करता।
- **अविश्वसनीय सामग्री प्रबंधन**: `formatPostBody` डिफ़ से प्राप्त फ़ाइल नामों को एस्केप करता है और बाहरी GitHub सामग्री को टूल रेंडर में अविश्वसनीय चिह्नित किया जाता है। [PRIVACY.md](PRIVACY.md) और [SECURITY.md](SECURITY.md) देखें।
- **ज्ञात सीमाएँ**: बैकग्राउंड समीक्षा रिकॉर्ड प्रोसेस मेमोरी में रहते हैं (`maxReviewRecords` द्वारा सीमित, पुनरारंभ पर साफ़) और प्रोफ़ाइल में `dsh-tool-jobs` की आवश्यकता होती है; `reviewMode: "model"` टोकन खर्च करता है और पंजीकृत `subagents` प्रदाता आवश्यक है।

## संगतता

| आयाम | स्थिति |
|---|---|
| **होस्ट** | DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0` (`v0.4.0-rc.1` पर सत्यापित, 0.2 संगतता परीक्षणों सहित) |
| **Node.js** | `>=24.9.0 <25 || >=26.13.1` (ऐतिहासिक रूप से `^22.19.0 \|\| >=24.0.0` पर परीक्षित) |
| **प्लेटफ़ॉर्म** | सभी प्लेटफ़ॉर्म (होस्ट प्लगइन + वेब सेटिंग्स कार्ड; आउटबाउंड GitHub REST/GraphQL एक्सेस) |
| **मॉडल** | कोई भी (डिफ़ॉल्ट स्थैतिक समीक्षा निश्चित है; मॉडल समीक्षा वैकल्पिक है) |

## एक्सटेंशन और उन्नत उपयोग

### न्यूनतम-अनुमति GitHub Actions सेटअप

```yaml
permissions:
  contents: read        # diffs, files, repo metadata
  pull-requests: write  # PR create/update/merge and inline review comments
  issues: write         # open, comment, close issues
  checks: write         # publish PR status-check verdicts
```

```yaml
- uses: PerryLink/dsh-github-bot@v0.10.7
  with:
    task: review
    deepseek-api-key: ${{ secrets.DEEPSEEK_API_KEY }}
    github-token: ${{ github.token }}
    dsh-version: 0.4.0-alpha.1
    plugin-version: 0.10.8
```

पुनरुत्पादनीय रन के लिए `dsh-version` और `plugin-version` पिन करें, और केवल इन्हीं चार अनुमतियों तक सीमित फ़ाइन-ग्रेन्ड PAT को प्राथमिकता दें।

## अक्सर पूछे जाने वाले प्रश्न

1. **मेरा GitHub टोकन कहाँ संग्रहीत होता है? क्या यह लॉग या त्रुटियों में लीक हो सकता है?**
   इसे `tokenRef` से मेल खाते हुए `$DSH_HOME/.credentials.yaml` में सहेजें। टोकन प्रति ऑपरेशन केवल `Authorization` हेडर में हल होते हैं और कभी कॉन्फ़िग, लॉग, रेंडर या त्रुटियों में प्रवेश नहीं करते।
2. **यदि कोई अनुमोदन उत्तरदाता जुड़ा न हो तो क्या लेखन चुपचाप सफल हो जाएँगे?**
   नहीं। लेखन टूल `tools/pre-execute` पर `ask` पर रुकते हैं और बिना उत्तरदाता के सुरक्षित रूप से विफल हो जाते हैं।
3. **बैकग्राउंड समीक्षा जॉब के लिए क्या आवश्यक है, और क्या यह पुनरारंभ के बाद बना रहता है?**
   इसके लिए प्रोफ़ाइल में `dsh-tool-jobs` आवश्यक है। समीक्षा रिपोर्ट मेमोरी में रहती हैं (`maxReviewRecords` सीमा) और पुनरारंभ पर रीसेट हो जाती हैं।
4. **क्या डिफ़ॉल्ट समीक्षा LLM टोकन खर्च करती है?**
   नहीं। `reviewMode: "static"` एक निश्चित शून्य-टोकन विश्लेषक है; केवल `reviewMode: "model"` LLM को कॉल करता है।

## इकोसिस्टम और इंटरऑपरेबिलिटी

- वितरण और गाइड: [Gitee Mirror](https://gitee.com/perrylink/dsh-github-bot) · [dshfind](https://dshfind.com/plugins/PerryLink/dsh-github-bot) · [OpenSSF Scorecard](https://securityscorecards.dev/viewer/?uri=github.com/PerryLink/dsh-github-bot) · [DSH Market](https://dsh.market/) · [Plugin Guide](https://perrylink.github.io/dsh-plugin-guide/)
- इंटरऑपरेबिलिटी: नेमस्पेस्ड टूल, शून्य सेवा/स्लॉट/HTTP रूट टकराव, `tools/pre-execute` `next()` के माध्यम से साफ़ डेलिगेट करता है (`dsh-plugin-doctor` K10–K13 सभी `pass`)।
- सभी 99 PerryLink प्लगइन का पूर्ण कैटलॉग: [Plugin Family](docs/family.md)।
- श्रेय: [@PerryLink](https://github.com/PerryLink), [@JosephTian876](https://github.com/JosephTian876) (#11), [@womeimingzi11](https://github.com/womeimingzi11) (#14), [@AraragiEro](https://github.com/AraragiEro) (#6), [@alexchenzl](https://github.com/alexchenzl) (#5)।

## विकास और लाइसेंस

```sh
pnpm install
pnpm run build && pnpm run typecheck && pnpm test
pnpm run verify:self-contained && pnpm run verify:artifacts && pnpm run check:readmes
```

<!-- automd:footer -->
[CONTRIBUTING](CONTRIBUTING.md), [SECURITY](SECURITY.md), [PRIVACY](PRIVACY.md), और [CHANGELOG](CHANGELOG.md) देखें। [Apache-2.0](LICENSE) के तहत लाइसेंस प्राप्त।
<!-- /automd:footer -->
