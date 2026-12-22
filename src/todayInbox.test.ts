import test from "node:test";
import assert from "node:assert/strict";
import {todayContent} from "./components/TodayInbox";

test("today inbox is prospect-focused, includes multiple apps, and never leaks the example property",()=>{
  const coloc=todayContent("colocacion"), admin=todayContent("administracion"), both=todayContent("ambas");
  for(const item of [coloc,admin,both]){
    assert.ok(item.chats.length>=8);
    assert.ok(item.alerts.length>=10);
    assert.deepEqual(new Set(item.alerts.map(a=>a.app)),new Set(["WhatsApp","Gmail","Calendar"]));
    assert.ok(!/Ámsterdam|Daniela|Tlachito/.test(JSON.stringify(item)));
    assert.ok(item.alerts.filter(a=>a.chatId).every(a=>item.chats.some(c=>c.id===a.chatId)));
  }
  assert.ok(coloc.chats.some(c=>c.id==="candidate"));
  assert.ok(!admin.chats.some(c=>c.id==="candidate"));
  assert.ok(admin.chats.some(c=>c.id==="leak"));
  assert.ok(!coloc.chats.some(c=>c.id==="leak"));
});
