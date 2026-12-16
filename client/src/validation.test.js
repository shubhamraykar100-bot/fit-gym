import { validateForm } from "./validation";

test("accepts valid contact details", () => {
  expect(validateForm({name:"Demo Student",email:"demo@example.com",message:"Membership question"},{contact:true})).toEqual({});
});
test("rejects empty name, invalid email and blank message", () => {
  expect(Object.keys(validateForm({name:" ",email:"invalid",message:" "},{contact:true}))).toEqual(["name","email","message"]);
});
test("rejects invalid optional phone", () => {
  expect(validateForm({name:"Demo",email:"demo@example.com",phone:"abc"}).phone).toBeDefined();
});
