import { test } from "node:test";
import assert from "node:assert/strict";
import { emptyNotebook, readNotebook, validCrop, validTask, taskStatus, removeCrop, validDate, sortTasks, todayLocal } from "../src/lib/farmNotebook.ts";

const crop = {id:"crop-1",name:"Banana",area:2.5,sowingDate:"2026-11-01",season:"rabi",stage:"growing",soilPH:6.8,notes:"Test note"};
const task = {id:"task-1",cropId:crop.id,title:"Inspect field",date:"2026-12-27",done:false};
test("reject invalid dates, crop area and measured pH", () => {
  assert.equal(validCrop(crop),true);
  assert.equal(validCrop({...crop,area:0}),false);
  assert.equal(validCrop({...crop,soilPH:15}),false);
  assert.equal(validCrop({...crop,sowingDate:"2026-02-31"}),false);
  assert.equal(validDate("2024-02-29"),true);
  assert.equal(validTask({...task,title:"  "}),false);
});
test("notebook loads valid records and rejects corrupt or orphaned data", () => {
  assert.deepEqual(readNotebook(null),emptyNotebook());
  const value={version:1,crops:[crop],tasks:[task]};
  assert.deepEqual(readNotebook(JSON.stringify(value)),value);
  assert.throws(()=>readNotebook("{"));
  assert.throws(()=>readNotebook(JSON.stringify({...value,crops:[]})));
});
test("task status distinguishes overdue, due today, upcoming and done", () => {
  assert.equal(taskStatus(task,"2026-12-27"),"today");
  assert.equal(taskStatus(task,"2026-12-28"),"overdue");
  assert.equal(taskStatus(task,"2026-12-26"),"upcoming");
  assert.equal(taskStatus({...task,done:true},"2026-12-28"),"done");
});
test("crop removal removes only its own tasks and sort places completed last", () => {
  const other={...crop,id:"crop-2"};
  const otherTask={...task,id:"task-2",cropId:other.id};
  assert.deepEqual(removeCrop({version:1,crops:[crop,other],tasks:[task,otherTask]},crop.id),{version:1,crops:[other],tasks:[otherTask]});
  assert.equal(sortTasks([{...task,done:true},otherTask])[0].id,otherTask.id);
});
