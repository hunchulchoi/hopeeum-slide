#!/usr/bin/env python3
"""Embed narration/runtime into the standalone deck and produce matching Plane notes."""
from pathlib import Path
import json,re,html
ROOT=Path(__file__).resolve().parents[1]
data=json.loads((ROOT/'narration.json').read_text())
page=(ROOT/'index.html').read_text()
style='<style id="cue-styles">\n'+(ROOT/'cue-styles.css').read_text()+'</style>'
if '<style id="cue-styles">' in page:page=re.sub(r'<style id="cue-styles">.*?</style>',lambda _:style,page,flags=re.S)
else:page=page.replace('</head>',style+'\n</head>')
panel='''<!-- SPEAKER PANEL START -->
<aside id="speaker-panel" aria-label="발표자 대사" hidden>
 <div class="speaker-top"><span id="speaker-status">발표자 메모 · 화면 공유 중에는 P로 별도 창을 여세요.</span><span class="speaker-timer-wrap"><button id="speaker-timer" class="speaker-timer" title="경과 시간 · 클릭: 일시정지/재개 · 더블클릭: 초기화">00:00</button><button id="close-notes" aria-label="메모 닫기">닫기</button></div>
 <select id="slide-picker" aria-label="슬라이드 선택"></select>
 <h2 id="speaker-title"></h2><div class="speaker-meta" id="speaker-meta"></div>
 <h3 id="cue-label"></h3><p id="cue-speech" aria-live="polite"></p>
 <div class="speaker-actions"><button id="notes-prev">← 이전 대사</button><button id="notes-next">다음 대사 →</button><button id="notes-restart">이 장 처음</button><button id="popout-notes">별도 창</button></div>
 <p class="speaker-next" id="next-cue"></p>
 <details><summary>이 장의 예상 질문·답변</summary><h3 id="qa-question"></h3><p id="qa-answer"></p></details>
 <p class="speaker-help">지금 보이는 대사를 말한 뒤 → 또는 Space를 누르면 다음 모션과 대사가 함께 나타납니다. PageDown / PageUp은 장 단위 이동, R은 이 장 처음입니다. 자동 음성 인식은 사용하지 않습니다.</p>
</aside>
<!-- SPEAKER PANEL END -->'''
if '<!-- SPEAKER PANEL START -->' in page:page=re.sub(r'<!-- SPEAKER PANEL START -->.*?<!-- SPEAKER PANEL END -->',lambda _:panel,page,flags=re.S)
else:page=page.replace('</main>','</main>\n'+panel)
page=re.sub(r'<script(?: id="(?:narration-data|presentation-runtime)"[^>]*)?>.*?</script>','',page,flags=re.S)
embedded=json.dumps(data,ensure_ascii=False).replace('</','<\\/')
runtime='<script id="narration-data" type="application/json">'+embedded+'</script>\n<script id="presentation-runtime">\n'+(ROOT/'presentation.js').read_text()+'</script>'
page=page.replace('</body>',runtime+'\n</body>')
page=re.sub(r'<div id="motion-state">.*?</div>','<div id="motion-state">→ / SPACE · 다음 대사·모션　PgDn · 다음 장　P · 발표자 창　N · 메모　? · 도움말</div>',page)
page=page.replace('aria-label="이전 슬라이드"','aria-label="이전 대사와 모션"').replace('aria-label="다음 슬라이드"','aria-label="다음 대사와 모션"')
if 'id="presenter-launch"' not in page:page=page.replace('<button id="prev"','<button id="presenter-launch" class="notes-launch" aria-label="발표자 창 열기">대사 P</button><button id="prev"')
if 'id="slide-nav"' not in page:page=page.replace('</main>','</main>\n<nav id="slide-nav" aria-label="슬라이드 목록"><div class="edge"></div><ol id="slide-list"></ol></nav>')
if 'id="fullscreen-btn"' not in page:page=page.replace('<button id="prev"','<button id="fullscreen-btn" class="notes-launch" aria-label="전체 화면 전환">전체화면 F</button><button id="prev"')
helptext='''<div class="help-box"><h2>대사에 맞춰 진행</h2><p><b>→ / Space / 클릭</b>다음 대사·모션</p><p><b>← / Backspace</b>이전 대사·모션</p><p><b>PageDown / PageUp</b>다음 / 이전 슬라이드</p><p><b>P / N</b>발표자 별도 창 / 화면 메모</p><p><b>R</b>현재 슬라이드 처음</p><p><b>Home / End</b>첫 장 / 마지막 장</p><p><b>F / M</b>전체 화면 / 모션 일시정지</p><p><b>?</b>도움말 열기·닫기</p><button id="close-help">닫기</button></div>'''
page=re.sub(r'<div class="help-box">.*?<button id="close-help">닫기</button></div>',lambda _:helptext,page,flags=re.S)
(ROOT/'index.html').write_text(page)
base='https://plane.devfor.link/zodiac/projects/10fd2550-a12c-46ff-99e3-499de912bd3a/pages/'
refs=[('최초 제안내용',base+'b6820c25-9806-4e91-8875-09b974fca049'),('기존 제안설명·질문·예상 Q&A',base+'133d35fb-f7cc-4147-abad-884685e2d31f'),('2026 ERP 가이드 확인',base+'4b58b908-6701-49b0-90d2-9a2779767c2c')]
md=['# 희망이음 제안 발표: 13장 대사·모션 큐시트','', '이 문서는 HTML 슬라이드의 발표자 메모와 같은 대사를 사용합니다. 기본 진행은 수동 큐 방식입니다. 음성 인식이나 자동 시간 전환 없이 발표자가 문단을 말한 뒤 다음 키를 눌러 모션을 진행합니다.','', '## 발표 조작','', '- 장 진입: 제목과 도입 대사를 확인합니다.','- → / Space / 화면 클릭: 다음 대사와 연결된 요소가 나타납니다. 마지막 대사 다음에는 다음 장으로 이동합니다.','- ← / Backspace: 직전 대사와 모션으로 돌아갑니다.','- PageDown / PageUp: 현재 장의 남은 모션을 건너뛰고 장 단위로 이동합니다.','- P: 대사·다음 큐·예상 Q&A를 보는 별도 발표자 창. 화상회의에서는 슬라이드 창만 공유합니다.','- N: 현재 화면에 메모를 표시합니다. 화면 공유에도 보이므로 리허설에 사용합니다.','- R: 현재 장의 대사와 모션을 처음으로 되돌립니다. F: 전체 화면. M: 모션 정지.','', '## 진행 계획','', '1–12장은 약 20–25분을 기준으로 연습하고, 13장의 고객 답변과 추가 Q&A에 15–20분, 합의 확인에 3–5분을 배정합니다. 시간은 리허설 기준이며 자동으로 넘어가지 않습니다.','', '## 발표 표현 기준','', '- 금액 7,000,000원·기간 50일, 경력 수치는 최초 제안에 기재된 범위로 설명합니다.','- 가명 화면은 개발 초기 샘플 제공용 예시입니다. 이름·상호명·금액을 임의 데이터로 바꾸며 운영 거래에는 적용하지 않습니다.','- CS 연계와 ERP 외부 연동 결의서 표시 기능은 매뉴얼에서 확인했지만, 둘의 관계와 신규 개발사 규격·권한·승인 범위는 추가 확인 대상입니다.','']
out=['<h1>희망이음 제안 발표: 13장 대사·모션 큐시트</h1>','<p>HTML 발표자 메모와 동일한 대사입니다. 발표자가 문단을 말한 뒤 다음 키를 눌러 모션을 진행합니다. 음성 인식이나 자동 시간 전환은 사용하지 않습니다.</p>','<h2>발표 조작</h2><ul>'+''.join('<li>'+html.escape(x)+'</li>' for x in ['장 진입: 제목과 도입 대사 표시','→ / Space / 화면 클릭: 다음 대사와 모션, 마지막 대사 뒤에는 다음 장','← / Backspace: 직전 대사와 모션','PageDown / PageUp: 장 단위 이동','P: 별도 발표자 창. 화상회의에서는 슬라이드 창만 공유','N: 현재 화면 메모 표시(공유 화면에도 보임)','R: 현재 장 처음 / F: 전체 화면 / M: 모션 정지'])+'</ul>','<h2>진행 계획</h2><p>1–12장 약 20–25분, 13장 고객 답변·추가 Q&A 15–20분, 합의 확인 3–5분을 기준으로 연습합니다. 자동 전환은 없습니다.</p>','<h2>발표 표현 기준</h2><p>700만 원·50일과 경력 수치는 최초 제안 기준입니다. 가명 화면은 개발 초기 샘플 제공용 예시로, 이름·상호명·금액을 임의 데이터로 바꾸며 운영 거래에는 적용하지 않습니다. CS 연계와 ERP 외부 연동 표시 기능의 관계 및 신규 개발사의 규격·권한·승인 범위는 확인이 필요합니다.</p>']
for i,s in enumerate(data,1):
 md += [f'## {i:02d}. {s["title"]}','',f'목적: {s["goal"]}', '']
 out += [f'<h2>{i:02d}. {html.escape(s["title"])}</h2>',f'<p><strong>목적:</strong> {html.escape(s["goal"])}</p>']
 for k,c in enumerate(s['cues']):
  label=('진입' if k==0 else f'클릭 {k}')+' — '+c['label']
  visual='제목과 도입 문구' if not c['selectors'] else c['label']+' 관련 요소 표시'
  md += [f'### {label}','',f'화면: {visual}','',f'> {c["speech"]}','']
  out += [f'<h3>{html.escape(label)}</h3>',f'<p><strong>화면:</strong> {html.escape(visual)}</p>',f'<blockquote><p>{html.escape(c["speech"])}</p></blockquote>']
 md += ['**예상 질문:** '+s['qa'][0],'','**답변:** '+s['qa'][1],'']
 out += [f'<p><strong>예상 질문:</strong> {html.escape(s["qa"][0])}</p>',f'<p><strong>답변:</strong> {html.escape(s["qa"][1])}</p>']
md += ['## 근거·관련 문서','']
out += ['<h2>근거·관련 문서</h2><ul>']
for name,url in refs:
 md.append(f'- [{name}]({url})');out.append(f'<li><a href="{url}">{html.escape(name)}</a></li>')
md.append('- [발표 슬라이드 저장소](https://forgejo.dgst.me/choihunchul/hopeeum-slide)')
out.append('<li><a href="https://forgejo.dgst.me/choihunchul/hopeeum-slide">발표 슬라이드 저장소</a></li></ul>')
(ROOT/'speaker-notes.md').write_text('\n'.join(md)+'\n')
(ROOT/'speaker-notes.html').write_text('\n'.join(out)+'\n')
print(f'Built {len(data)} slides, {sum(len(s["cues"]) for s in data)} narration cues and matching Plane notes.')
