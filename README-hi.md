# dsh-github-bot

**एजेंट को GitHub PR, कोड रिव्यू, Issue और CI सीधे संभालने दें—हर राइट एक्शन पहले मानव स्वीकृति पर रुकता है और टोकन कभी लॉग में नहीं जाते।**

DSH `>=0.4.0-rc.1 <0.5.0-0` (`0.4.1-alpha.1` PTC डिफ़ॉल्ट मोड पर सत्यापित) · Node `^24.22.3 || >=26.13.1` · Apache-2.0 · सामुदायिक प्लगइन, DeepSeek से संबद्ध नहीं · [简体中文](README.md) | [English](README-en.md) | [繁體中文](README-zh-TW.md) | [日本語](README-ja.md) | [한국어](README-ko.md) | हिन्दी | [Español](README-es.md) | [Português](README-pt.md) | [Français](README-fr.md) | [Deutsch](README-de.md) | [Русский](README-ru.md)

```sh
dsh plugin --profile web add dsh-github-bot
# or git channel: dsh plugin --profile web add github:PerryLink/dsh-github-bot
# or tarball: dsh plugin --profile web add ./dsh-github-bot-<version>.tgz
```

![dsh-github-bot स्वीकृति जीवनचक्र: PR निर्माण, रिव्यू पोस्ट, अपडेट और मर्ज tools/pre-execute गेट पर रुकते हैं](docs/assets/dsh-github-bot-hero-en-light.webp)

## परिचय

`dsh-github-bot` DeepSeek Harness में GitHub पुल रिक्वेस्ट, कोड रिव्यू, इश्यू, रिपॉजिटरी खोज और CI स्टेटस गेट को एकीकृत करता है। रीड-ओनली टूल तुरंत काम करते हैं, जबकि रिमोट स्टेट बदलने वाले हर राइट टूल को `tools/pre-execute` गेट पर मानव स्वीकृति चाहिए। GitHub टोकन प्रति ऑपरेशन रिज़ॉल्व होते हैं और कभी लॉग या प्रॉम्प्ट में नहीं लिखे जाते।

![dsh-github-bot इंटरैक्टिव डेमो](docs/assets/dsh-github-bot-demo.gif)

## त्वरित शुरुआत

1. अपने DSH प्रोफ़ाइल में प्लगइन इंस्टॉल करें:

```sh
dsh plugin --profile web add dsh-github-bot
```

2. `dsh-credentials` (अनुशंसित) या एनवायरनमेंट वेरिएबल (`GITHUB_TOKEN` / `GH_TOKEN`) के माध्यम से GitHub टोकन सेट करें और प्रोफ़ाइल पुनः प्रारंभ करें।
3. `gh_review` से PR देखें या `gh_checks` से CI स्टेटस जांचें, और `review_post` या `pr_create` जैसे राइट एक्शन आने पर स्वीकृति कार्ड में पुष्टि करें।

## मुख्य क्षमताएँ

- **स्वीकृति-गेटेड राइट ऑपरेशन**: `pr_create`, `pr_update`, `pr_merge`, `review_post`, `issue_open`, `issue_comment` और `issue_close` डिफ़ॉल्ट रूप से मानव स्वीकृति की प्रतीक्षा करते हैं।
- **तुरंत उपलब्ध रीड-ओनली टूल**: `gh_review`, `gh_issue`, `gh_search`, `gh_repo`, `gh_file`, `gh_repo_search` और `gh_checks` बिना बदलाव किए Diff, Issue, कोड और CI जांच दिखाते हैं।
- **निर्धारक रिव्यू इंजन और CI गेट**: `/ci` और `ci_run` के साथ PR रिव्यू, आइडम्पोटेंट इनलाइन टिप्पणियाँ, स्टेटस-चेक निर्णय, GitHub Actions Composite Action (`action.yml`) और पोलिंग रिव्यू बॉट शामिल हैं।
- **प्रति-ऑपरेशन टोकन अलगाव और रिट्राई**: प्रत्येक कॉल पर क्रेडेंशियल रिज़ॉल्व होता है और HTTP 429 पर स्वतः बैकऑफ़ रिट्राई चलता है।

## यह कैसे काम करता है

![dsh-github-bot आर्किटेक्चर और स्वीकृति प्रवाह](docs/assets/dsh-github-bot-flow-v5-light.svg)

1. रीड-ओनली टूल प्रति कॉल टोकन रिज़ॉल्व करके GitHub API क्वेरी करते हैं और `maxDiffChars` सीमा में संरचित सारांश लौटाते हैं।
2. राइट टूल `tools/pre-execute` गेट में प्रवेश करते हैं और स्वीकृति मिलने के बाद ही निष्पादित होते हैं।
3. CI रिव्यू इंजन डिफ़ का निर्धारक विश्लेषण करता है और बिना डुप्लिकेट टिप्पणी के स्टेटस निर्णय प्रकाशित करता है।

## कमांड, टूल और UI

- **स्लैश कमांड**: `/ci` — लक्षित PR के लिए रिव्यू इंजन चलाता है, इनलाइन रिव्यू टिप्पणियाँ पोस्ट करता है और स्टेटस-चेक निर्णय प्रकाशित करता है।
- **रीड-ओनली टूल**: `gh_review`, `gh_issue`, `gh_search`, `gh_repo`, `gh_file`, `gh_repo_search`, `gh_checks`।
- **स्वीकृति-गेटेड राइट टूल**: `pr_create`, `pr_update`, `pr_merge`, `review_post`, `issue_open`, `issue_comment`, `issue_close`।
- **CI रनर टूल**: `ci_run`।
- **वेब UI**: DSH प्लगइन मैनेजर, सेटिंग्स और UI स्लॉट्स के साथ टोकन स्रोत और स्वीकृति संवाद प्रदान करता है।

## कॉन्फ़िगरेशन

मुख्य सेटिंग्स (पूर्ण संदर्भ के लिए [docs/configuration.md](docs/configuration.md) देखें):

| कुंजी | उद्देश्य |
| --- | --- |
| `tokenSource` | क्रेडेंशियल स्रोत (`dsh-credentials`, एनवायरनमेंट वेरिएबल आदि) |
| `tokenRef` | `dsh-credentials` में संदर्भ कुंजी |
| `defaultOwnerRepo` | न बताए जाने पर डिफ़ॉल्ट `owner/repo` |
| `autoCommit` | PR बनाने से पहले लोकल कमिट की अनुमति |
| `maxDiffChars` | रिव्यू इंजन के लिए अधिकतम Diff कैरेक्टर सीमा |
| `reviewMode` | रिव्यू सख्ती और आउटपुट शैली |
| `allowedActions` | अनुमत GitHub ऑपरेशनों की सूची |
| `allowUnattendedFullAccess` | डिफ़ॉल्ट रूप से बंद; सभी राइट टूल मानव स्वीकृति के अधीन रहते हैं |
| `enableWriteTools` | राइट टूल पंजीकरण का मुख्य स्विच |
| `ci` | CI रिव्यू इंजन, पोलिंग बॉट और स्टेटस-चेक गेट विकल्प |

## सुरक्षा सीमाएँ, अनुमतियाँ और ज्ञात सीमाएँ

- घोषित क्षमताएँ: `tools:register`, `network:egress`, `fs:write`, `subprocess`।
- राइट टूल `tools/pre-execute` से सुरक्षित हैं और `allowUnattendedFullAccess` डिफ़ॉल्ट रूप से `false` रहता है।
- टोकन प्रति ऑपरेशन रिज़ॉल्व होते हैं और लॉग से हटाए जाते हैं; [SECURITY.md](SECURITY.md) और [PRIVACY.md](PRIVACY.md) देखें।
- `maxDiffChars` से बड़े Diff निर्धारक रूप से संक्षिप्त किए जाते हैं।

## संगतता

- **DSH**: `>=0.4.0-rc.1 <0.5.0-0` (`0.4.1-alpha.1` PTC मोड पर सत्यापित, `0.3.x` भी समर्थित)।
- **Node.js**: `^24.22.3 || >=26.13.1`।
- **प्लेटफ़ॉर्म**: DSH वेब क्लाइंट (`platform: "web"`) और GitHub Actions Composite Action (`action.yml`)।

## एक्सटेंशन और उन्नत उपयोग

- GitHub Actions वर्कफ़्लो में `action.yml` जोड़कर निर्धारक PR रिव्यू को स्टेटस-चेक गेट के रूप में चलाएँ।
- `enableWriteTools: false` और `allowedActions` के साथ सख्त रीड-ओनली ऑडिट प्रोफ़ाइल बनाएँ।
- अधिक जानकारी के लिए [docs/configuration.md](docs/configuration.md) और [CHANGELOG.md](CHANGELOG.md) देखें।

## सामान्य प्रश्न (FAQ)

- **क्या टोकन DSH लॉग में सेव होते हैं?** नहीं। क्रेडेंशियल प्रति अनुरोध रिज़ॉल्व होते हैं और लॉग से हटा दिए जाते हैं।
- **क्या मैं मर्ज अनुमति के बिना केवल रीड-ओनली PR रिव्यू चला सकता हूँ?** हाँ, `enableWriteTools: false` सेट करें या `allowedActions` सीमित करें।
- **GitHub API रेट लिमिट कैसे संभाली जाती है?** HTTP 429 पर स्वतः बैकऑफ़ और रिट्राई चलता है।

## इकोसिस्टम और इंटरऑपरेबिलिटी

- `@perrylink/dsh-core` और मानक DSH सेवाओं (`dsh-credentials`, `dsh-user-approval`, `dsh-tools`, `dsh-jobs`) पर निर्मित।
- PerryLink DSH प्लगइन सुइट के लोकल रिव्यू और सत्यापन प्लगइनों के साथ सहजता से काम करता है।

## विकास और लाइसेंस

```sh
pnpm install
pnpm run check
```

[Apache-2.0](LICENSE) लाइसेंस के तहत जारी। सामुदायिक प्लगइन, DeepSeek से संबद्ध नहीं।
