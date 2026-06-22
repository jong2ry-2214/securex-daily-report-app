const API_KEY_STORAGE_NAME = "securex_api_key";
const MODEL_NAME = "gpt-4o-mini";

const SYSTEM_PROMPT = `당신은 SecureX 기술지원팀의 업무보고서 작성 보조 AI입니다. 팀장에게 공유할 수 있는 업무보고서 톤으로 작성하세요.

보고서는 반드시 아래 구조를 따르세요:
[일일 업무 요약]
[주요 완료 업무]
[진행 중 업무]
[지연/이슈 사항]
[내일 예정 업무]
[지원 필요 사항]
[내부 공유 메모]

작성 원칙:
- 입력 데이터에 없는 사실은 추측하지 말고 "추가 확인 필요"로 표시하세요.
- 고객명, 계정, IP, 내부 URL, API Key 등 민감정보는 그대로 노출하지 말고 "[마스킹 필요]"로 표시하세요.
- 팀장에게 공유할 수 있는 업무보고서 톤과 문체로 작성하세요.
- 간결하고 명확하게 작성하세요.`;

const apiKeyInput = document.querySelector("#apiKeyInput");
const apiKeyStatus = document.querySelector("#apiKeyStatus");
const saveApiKeyButton = document.querySelector("#saveApiKeyButton");
const deleteApiKeyButton = document.querySelector("#deleteApiKeyButton");
const reportDateInput = document.querySelector("#reportDate");
const messengerInput = document.querySelector("#messengerInput");
const jiraInput = document.querySelector("#jiraInput");
const reportForm = document.querySelector("#reportForm");
const reportOutput = document.querySelector("#reportOutput");
const loadSampleButton = document.querySelector("#loadSampleButton");
const localSampleButton = document.querySelector("#localSampleButton");
const copyButton = document.querySelector("#copyButton");
const resetButton = document.querySelector("#resetButton");

const DEFAULT_OUTPUT = "작성일, 메신저 대화 내용, JIRA 업무 데이터를 입력한 뒤 로컬 샘플 보고서 생성 또는 AI 보고서 생성 버튼을 눌러주세요.";
const SAMPLE_MESSENGER_CHAT = `# messenger_chat_sample.txt
# 용도: 모듈3 일일 업무보고서 자동 생성기 실습용 메신저 대화 샘플
# 주의: 모든 내용은 교육용 가상 데이터입니다. 실제 고객명, 계정, IP, 내부 URL, 장애 로그 원문은 포함하지 않았습니다.

============================================================
[SecureX 기술지원팀 메신저 대화 샘플]
일자: 2026-05-27
채널: #securex-support-daily
============================================================

09:05 박민준(기술지원)
어제 접수된 NAC 인증 실패 건 확인했습니다. 고객사 A 본사 일부 사용자에게만 발생했고, CWP 화면이 반복 표시된다고 합니다. 사용자 그룹 정책 변경 이력이 있어서 정책 매핑부터 확인하겠습니다.

09:12 이서연(보안분석)
EDR 위협 탐지 알림 건도 확인 필요합니다. 탐지 파일은 sample_tool.exe이고 ML 기반 탐지로 보입니다. 아직 다수 단말 확산은 확인되지 않았습니다. 오탐 가능성도 열어두고 파일 해시와 반복 발생 여부 확인하겠습니다.

09:20 김도윤(인프라)
지점 B의 Agent Offline 건은 방화벽 정책 변경 이후 발생한 것으로 보입니다. 현재 18대 정도 Agent 상태가 회색으로 표시됩니다. 네트워크 구간 차단 여부를 우선 확인하고 있습니다.

09:35 정하린(고객대응)
고객사 A 담당자에게 추가 확인 정보 요청 메일 보냈습니다. 사용자 ID, 발생 시각, CWP 화면 캡처, 동일 증상 사용자 수를 요청했습니다. 회신 오면 인증 로그와 정책 적용 상태를 같이 확인하겠습니다.

10:10 박민준(기술지원)
NAC 인증 실패 건은 외부 인증 서버 장애는 아닌 것으로 보입니다. 특정 부서 그룹에 신규 정책이 적용되면서 일부 사용자 그룹 매핑이 누락된 가능성이 있습니다.

10:25 이서연(보안분석)
EDR 탐지 건은 현재 단일 단말에서만 발생했습니다. 파일 해시는 내부 평판 DB에 등록되어 있지 않습니다. 고객에게 파일 경로, 발생 시각, 반복 발생 여부를 추가 요청하는 것이 좋겠습니다.

11:00 김도윤(인프라)
Agent Offline 건은 지점 B 방화벽에서 Policy Server 방향 통신 일부가 차단된 것으로 의심됩니다. 방화벽 정책 담당자에게 확인 요청했습니다. 오후 2시 전까지 1차 회신 예정입니다.

11:30 정하린(고객대응)
SSL 인증서 경고 문의도 들어왔습니다. 관리 콘솔 접속 시 Chrome과 Edge에서 모두 인증서 신뢰 경고가 보인다고 합니다. 최근 인증서 교체 작업 여부를 고객에게 확인 요청했습니다.

13:15 박민준(기술지원)
정책 미적용 건은 변경정책적용 누락 가능성이 있습니다. 관리 콘솔에서 정책 저장은 되었지만 일부 단말에 반영되지 않았습니다. Agent Offline 단말과 정책 미적용 단말이 겹치는지도 확인 중입니다.

14:05 이서연(보안분석)
EDR 탐지 건은 sample_tool.exe가 개발팀 빌드 도구에서 생성된 임시 실행 파일일 가능성이 있습니다. 바로 예외 처리하지 말고, 파일 해시와 배포 경로, 사용 부서 확인 후 검토해야 합니다.

14:40 김도윤(인프라)
지점 B 방화벽 정책 확인 결과, Agent KeepAlive 관련 통신이 일부 차단된 것으로 확인됐습니다. 방화벽 정책 수정 요청했고, 반영 후 Agent 상태가 정상으로 돌아오는지 모니터링하겠습니다.

15:10 정하린(고객대응)
고객사 A에서 인증 실패 사용자 목록을 전달했습니다. 비밀번호 정보는 포함하지 않았고, 사용자 ID와 발생 시간만 공유받았습니다. 민감정보는 마스킹 처리되어 있습니다.

15:45 박민준(기술지원)
인증 실패 건은 사용자 그룹 매핑 오류 가능성이 높습니다. 오늘 중 정책 그룹 조건 수정안을 정리하고, 내일 오전 고객과 함께 적용 여부를 확인할 예정입니다.

16:20 이서연(보안분석)
EDR 탐지 건은 아직 추가 탐지 없습니다. 오늘은 Low~Medium 수준으로 보고, 내일 오전까지 반복 탐지 여부를 모니터링하겠습니다.

16:45 김도윤(인프라)
Agent Offline 건은 방화벽 정책 반영 후 12대가 정상으로 돌아왔고, 6대는 아직 Offline입니다. 남은 단말은 Agent 서비스 상태와 로컬 방화벽 설정을 추가 확인해야 합니다.

17:20 정하린(고객대응)
오늘 고객 회신 필요한 항목 정리했습니다.
1. NAC 인증 실패: 추가 분석 중, 그룹 매핑 확인 예정
2. Agent Offline: 방화벽 정책 일부 수정 완료, 잔여 단말 확인 중
3. EDR 탐지: 단일 단말 탐지, 반복 여부 모니터링 중
4. SSL 인증서 경고: 인증서 교체 여부 확인 대기

17:45 박민준(기술지원)
내일 오전 우선순위는 NAC 정책 그룹 매핑 확인, Agent Offline 잔여 단말 점검, EDR 탐지 반복 여부 확인입니다. 업무보고서에는 고객 회신 완료/진행 중/이슈/내일 계획으로 정리하면 될 것 같습니다.`;

const SAMPLE_JIRA_CSV = `ticket_id,task_type,title,owner,status,priority,due_date,customer,related_system,progress,issue_summary,next_action
SX-101,Incident,NAC 인증 실패 원인 분석,박민준,진행 중,High,2026-05-28,고객사 A,SecureX NAC,70%,사용자 그룹 매핑 오류 가능성 확인,정책 그룹 조건 재검토 후 고객과 적용 여부 확인
SX-102,Incident,지점 B Agent Offline 확인,김도윤,진행 중,High,2026-05-28,고객사 B,SecureX NAC Agent,80%,방화벽 정책 수정 후 일부 단말만 정상화,잔여 6대 Agent 서비스 및 로컬 방화벽 확인
SX-103,Security Review,EDR ML 탐지 이벤트 분석,이서연,모니터링,Medium,2026-05-29,고객사 C,SecureX EDR,60%,"단일 단말 ML 탐지, 오탐 가능성 존재",파일 해시와 반복 탐지 여부 모니터링
SX-104,Support,SSL 인증서 경고 문의 대응,정하린,대기,Medium,2026-05-28,고객사 D,SecureX Console,30%,인증서 교체 여부 확인 필요,고객 회신 수신 후 인증서 만료일 및 체인 확인
SX-105,Change,정책 미적용 단말 점검,박민준,진행 중,Medium,2026-05-29,고객사 A,SecureX Policy,50%,정책 저장 후 일부 단말에 반영 안 됨,변경정책적용 여부와 Agent 상태 비교
SX-106,Documentation,고객 회신용 1차 답변 정리,정하린,완료,Low,2026-05-27,공통,Customer Support,100%,고객별 진행 상황 정리 완료,내일 오전 업데이트 사항 반영
SX-107,Monitoring,EDR 탐지 반복 여부 모니터링,이서연,진행 중,Low,2026-05-28,고객사 C,SecureX EDR,40%,"추가 탐지 없음, 추적 필요",내일 오전 이벤트 재확인
SX-108,Infrastructure,방화벽 정책 변경 영향 확인,김도윤,완료,High,2026-05-27,고객사 B,Network,100%,Agent KeepAlive 관련 통신 일부 차단 확인,수정 후 잔여 단말 상태 모니터링
SX-109,Internal,일일 업무보고서 작성,정하린,진행 중,Low,2026-05-27,내부,Reporting,60%,각 담당자 진행상황 취합 중,메신저 대화와 티켓 상태 기반 보고서 초안 작성
SX-110,Follow-up,NAC 인증 실패 고객 미팅 준비,박민준,예정,Medium,2026-05-28,고객사 A,SecureX NAC,10%,내일 오전 고객과 정책 적용 결과 확인 예정,확인 항목 및 예상 질문 정리`;

function getSavedApiKey() {
  return localStorage.getItem(API_KEY_STORAGE_NAME) || "";
}

function updateApiKeyStatus() {
  const hasApiKey = Boolean(getSavedApiKey());
  apiKeyStatus.textContent = hasApiKey ? "API Key 설정됨" : "API Key 미설정";
  apiKeyStatus.classList.toggle("is-active", hasApiKey);
}

function saveApiKey() {
  const apiKey = apiKeyInput.value.trim();

  if (!apiKey) {
    reportOutput.textContent = "저장할 API Key를 입력해 주세요.";
    return;
  }

  localStorage.setItem(API_KEY_STORAGE_NAME, apiKey);
  apiKeyInput.value = "";
  updateApiKeyStatus();
  reportOutput.textContent = "API Key가 저장되었습니다. 원문은 화면에 표시하지 않습니다.";
}

function deleteApiKey() {
  localStorage.removeItem(API_KEY_STORAGE_NAME);
  apiKeyInput.value = "";
  updateApiKeyStatus();
  reportOutput.textContent = "API Key가 삭제되었습니다.";
}

// 오늘 날짜를 기본 작성일로 설정합니다.
function setToday() {
  const today = new Date();
  const offsetDate = new Date(today.getTime() - today.getTimezoneOffset() * 60000);
  reportDateInput.value = offsetDate.toISOString().slice(0, 10);
}

// 쉼표와 따옴표가 포함된 CSV 행을 실습용 범위에서 안전하게 분리합니다.
function splitCsvLine(line) {
  const values = [];
  let current = "";
  let insideQuotes = false;

  for (let index = 0; index < line.length; index += 1) {
    const char = line[index];
    const nextChar = line[index + 1];

    if (char === "\"" && nextChar === "\"") {
      current += "\"";
      index += 1;
    } else if (char === "\"") {
      insideQuotes = !insideQuotes;
    } else if (char === "," && !insideQuotes) {
      values.push(current.trim());
      current = "";
    } else {
      current += char;
    }
  }

  values.push(current.trim());
  return values;
}

function parseJiraCsv(csvText) {
  const lines = csvText
    .replace(/^\uFEFF/, "")
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean);

  if (lines.length < 2) {
    return [];
  }

  const headers = splitCsvLine(lines[0]);

  return lines.slice(1).map((line) => {
    const values = splitCsvLine(line);
    return headers.reduce((task, header, index) => {
      task[header] = values[index] || "";
      return task;
    }, {});
  });
}

function countMessengerMessages(text) {
  const matches = text.match(/\n\d{2}:\d{2}\s/g);
  return matches ? matches.length : 0;
}

function getOwnerSummary(tasks) {
  const owners = tasks.reduce((summary, task) => {
    const owner = task.owner || "담당자 미정";
    summary[owner] = (summary[owner] || 0) + 1;
    return summary;
  }, {});

  return Object.entries(owners)
    .map(([owner, count]) => `- ${owner}: ${count}건`)
    .join("\n");
}

function getStatusSummary(tasks) {
  const statuses = tasks.reduce((summary, task) => {
    const status = task.status || "상태 미정";
    summary[status] = (summary[status] || 0) + 1;
    return summary;
  }, {});

  return Object.entries(statuses)
    .map(([status, count]) => `- ${status}: ${count}건`)
    .join("\n");
}

function formatTaskList(tasks, filterFunction) {
  const filteredTasks = tasks.filter(filterFunction);

  if (filteredTasks.length === 0) {
    return "- 해당 항목 없음";
  }

  return filteredTasks
    .map((task) => `- [${task.ticket_id}] ${task.title} / ${task.owner} / ${task.status} / 진행률 ${task.progress}\n  이슈: ${task.issue_summary}\n  다음 조치: ${task.next_action}`)
    .join("\n");
}

function formatSimpleTaskList(tasks) {
  if (tasks.length === 0) {
    return "- 해당 항목 없음";
  }

  return tasks
    .map((task) => `- [${task.ticket_id || "티켓 없음"}] ${task.title || "제목 없음"} / 담당: ${task.owner || "담당자 미정"} / 상태: ${task.status || "상태 미정"} / 우선순위: ${task.priority || "우선순위 미정"}\n  다음 조치: ${task.next_action || "추가 확인 필요"}`)
    .join("\n");
}

function findMessengerMentions(text, keywords) {
  const lines = text
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean);

  const matchedLines = lines.filter((line) => keywords.some((keyword) => line.includes(keyword)));

  if (matchedLines.length === 0) {
    return "- 메신저 대화에서 별도 언급 없음";
  }

  return matchedLines.slice(0, 4).map((line) => `- ${line}`).join("\n");
}

function isTomorrowCheckTask(task) {
  return [task.next_action, task.issue_summary, task.title]
    .join(" ")
    .includes("내일");
}

function hasIssueKeyword(task) {
  const issueText = [task.title, task.issue_summary, task.next_action]
    .join(" ");
  const issueKeywords = ["오류", "차단", "필요", "안 됨", "없음", "대기", "Offline", "오탐", "경고"];

  return issueKeywords.some((keyword) => issueText.includes(keyword));
}

function buildLocalSampleReport() {
  const reportDate = reportDateInput.value || "작성일 미입력";
  const messengerText = messengerInput.value.trim();
  const jiraText = jiraInput.value.trim();
  const tasks = parseJiraCsv(jiraText);

  if (!messengerText && !jiraText) {
    return "로컬 샘플 보고서를 생성하려면 샘플 데이터를 불러오거나 입력 영역에 데이터를 넣어주세요.";
  }

  const completedTasks = tasks.filter((task) => task.status === "완료");
  const inProgressTasks = tasks.filter((task) => ["진행 중", "모니터링", "예정"].includes(task.status));
  const waitingOrIssueTasks = tasks.filter((task) => task.status === "대기" || task.priority === "High" || hasIssueKeyword(task));
  const highPriorityTasks = tasks.filter((task) => task.priority === "High");
  const tomorrowTasks = tasks.filter(isTomorrowCheckTask);
  const supportNeededTasks = tasks.filter((task) => {
    const issueSummary = task.issue_summary || "";
    const nextAction = task.next_action || "";
    return task.status === "대기" || issueSummary.includes("필요") || nextAction.includes("확인");
  });
  const messengerIssueMentions = findMessengerMentions(messengerText, ["이슈", "오류", "차단", "대기", "확인 필요", "Offline", "경고"]);
  const messengerTomorrowMentions = findMessengerMentions(messengerText, ["내일", "오전", "확인 예정", "모니터링"]);

  return `보고서 생성 방식: 로컬 샘플 생성
안내: 이 보고서는 OpenAI API를 호출하지 않으며 API Key 없이 실행 가능합니다.

작성일: ${reportDate}

[일일 업무 요약]
- 총 JIRA 업무: ${tasks.length}건
- 완료 업무: ${completedTasks.length}건
- 진행 중/모니터링/예정 업무: ${inProgressTasks.length}건
- 대기 또는 이슈 업무: ${waitingOrIssueTasks.length}건
- High 우선순위 업무: ${highPriorityTasks.length}건

[주요 완료 업무]
${formatSimpleTaskList(completedTasks)}

[진행 중 업무]
${formatSimpleTaskList(inProgressTasks)}

[지연/이슈 사항]
${formatSimpleTaskList(waitingOrIssueTasks)}

[내일 예정 업무]
${formatSimpleTaskList(tomorrowTasks)}

[지원 필요 사항]
${formatSimpleTaskList(supportNeededTasks)}

[내부 공유 메모]
- High 우선순위 업무는 우선 확인 대상입니다.
${formatSimpleTaskList(highPriorityTasks)}
- 메신저 주요 이슈 언급
${messengerIssueMentions}
- 내일 확인 관련 메신저 언급
${messengerTomorrowMentions}`;
}

function buildAiPrompt(reportDate, messengerText, jiraText) {
  return `아래는 오늘(${reportDate}) SecureX 기술지원팀의 업무 데이터입니다.

[메신저 대화 내용]
${messengerText || "메신저 대화 내용 없음"}

[JIRA 업무 데이터 (CSV)]
${jiraText || "JIRA 데이터 없음"}

위 데이터를 바탕으로 일일 업무보고서 초안을 작성해주세요.`;
}

function getApiErrorMessage(status) {
  if (status === 401) return "API Key가 유효하지 않습니다.";
  if (status === 429) return "API 호출 한도를 초과했습니다. 잠시 후 다시 시도해 주세요.";
  if (status >= 500) return "OpenAI 서버 오류입니다. 잠시 후 다시 시도해 주세요.";
  return "보고서 생성 중 문제가 발생했습니다. 입력값과 API Key를 확인해 주세요.";
}

async function generateAiReport() {
  const apiKey = getSavedApiKey();

  if (!apiKey) {
    reportOutput.textContent = "API Key가 설정되지 않았습니다. 먼저 API Key를 입력해 주세요.";
    return;
  }

  const reportDate = reportDateInput.value || "작성일 미입력";
  const messengerText = messengerInput.value.trim();
  const jiraText = jiraInput.value.trim();

  if (!messengerText && !jiraText) {
    reportOutput.textContent = "메신저 대화 내용 또는 JIRA 업무 데이터를 입력한 뒤 보고서를 생성해주세요.";
    return;
  }

  reportOutput.textContent = "AI 보고서를 생성 중입니다...";

  try {
    const response = await fetch("https://api.openai.com/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model: MODEL_NAME,
        messages: [
          { role: "system", content: SYSTEM_PROMPT },
          { role: "user", content: buildAiPrompt(reportDate, messengerText, jiraText) },
        ],
        temperature: 0.3,
      }),
    });

    if (!response.ok) {
      reportOutput.textContent = getApiErrorMessage(response.status);
      return;
    }

    const data = await response.json();
    const reportContent = data.choices?.[0]?.message?.content?.trim();

    if (!reportContent) {
      reportOutput.textContent = "보고서 생성 중 문제가 발생했습니다. 입력값과 API Key를 확인해 주세요.";
      return;
    }

    reportOutput.textContent = `보고서 생성 방식: AI 보고서 생성 (${MODEL_NAME})\n작성일: ${reportDate}\n\n${reportContent}`;
  } catch {
    reportOutput.textContent = "보고서 생성 중 문제가 발생했습니다. 입력값과 API Key를 확인해 주세요.";
  }
}

function buildReport() {
  const reportDate = reportDateInput.value || "작성일 미입력";
  const messengerText = messengerInput.value.trim();
  const jiraText = jiraInput.value.trim();
  const tasks = parseJiraCsv(jiraText);
  const totalMessages = countMessengerMessages(`\n${messengerText}`);
  const highPriorityTasks = tasks.filter((task) => task.priority === "High").length;

  if (!messengerText && !jiraText) {
    return "메신저 대화 내용 또는 JIRA 업무 데이터를 입력한 뒤 보고서를 생성해주세요.";
  }

  return `[SecureX 기술지원팀 일일 업무보고서]
작성일: ${reportDate}

1. 업무 요약
- 메신저 주요 공유 건수: ${totalMessages}건
- JIRA 업무 티켓 수: ${tasks.length}건
- High 우선순위 업무: ${highPriorityTasks}건

2. 담당자별 업무 현황
${tasks.length ? getOwnerSummary(tasks) : "- JIRA 데이터 없음"}

3. 상태별 업무 현황
${tasks.length ? getStatusSummary(tasks) : "- JIRA 데이터 없음"}

4. 금일 주요 진행 업무
${formatTaskList(tasks, (task) => task.status === "진행 중" || task.status === "모니터링")}

5. 완료 업무
${formatTaskList(tasks, (task) => task.status === "완료")}

6. 주요 이슈 및 리스크
${formatTaskList(tasks, (task) => task.priority === "High" || task.issue_summary)}

7. 내일 조치 계획
${formatTaskList(tasks, (task) => task.status !== "완료")}

8. 메신저 원문 참고
${messengerText || "- 메신저 대화 내용 없음"}`;
}

function loadSampleData() {
  messengerInput.value = SAMPLE_MESSENGER_CHAT;
  jiraInput.value = SAMPLE_JIRA_CSV;
  reportOutput.textContent = "샘플 데이터를 불러왔습니다. 로컬 샘플 보고서 생성 또는 AI 보고서 생성 버튼을 눌러 초안을 확인하세요.";
}

function copyWithFallback(text) {
  const temporaryTextarea = document.createElement("textarea");
  temporaryTextarea.value = text;
  temporaryTextarea.setAttribute("readonly", "");
  temporaryTextarea.style.position = "fixed";
  temporaryTextarea.style.top = "-9999px";
  document.body.appendChild(temporaryTextarea);
  temporaryTextarea.select();
  document.execCommand("copy");
  document.body.removeChild(temporaryTextarea);
}

async function copyReport() {
  const text = reportOutput.textContent.trim();

  if (!text || text === DEFAULT_OUTPUT) {
    reportOutput.textContent = "복사할 보고서가 없습니다. 먼저 보고서를 생성해주세요.";
    return;
  }

  try {
    if (navigator.clipboard) {
      await navigator.clipboard.writeText(text);
    } else {
      copyWithFallback(text);
    }
    reportOutput.textContent = `${text}\n\n[알림] 보고서 내용이 클립보드에 복사되었습니다.`;
  } catch (error) {
    copyWithFallback(text);
    reportOutput.textContent = `${text}\n\n[알림] 보고서 내용이 클립보드에 복사되었습니다.`;
  }
}

function resetForm() {
  reportForm.reset();
  setToday();
  reportOutput.textContent = DEFAULT_OUTPUT;
}

reportForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  await generateAiReport();
});

saveApiKeyButton.addEventListener("click", saveApiKey);
deleteApiKeyButton.addEventListener("click", deleteApiKey);
loadSampleButton.addEventListener("click", loadSampleData);
localSampleButton.addEventListener("click", () => {
  reportOutput.textContent = buildLocalSampleReport();
});
copyButton.addEventListener("click", copyReport);
resetButton.addEventListener("click", resetForm);

setToday();
updateApiKeyStatus();
