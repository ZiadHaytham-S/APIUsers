import fs from "fs";
import path from "path";
import http from "http";
import { createGzip, gzip } from "zlib";
// Part One;
//1-
// const filePath = path.resolve('./data.txt');
// const readStream = fs.createReadStream(filePath, {encoding:'utf-8' , highWaterMark:64 *1024});
// readStream.on('data' ,(chunk)=>{
//     console.log('=================');
//     console.log(chunk);

// })
// readStream.on('end' , ()=>{
//     console.log('End Reading');

// })
// readStream.on('error' , (err)=>{
//     console.log(err);

// })

//2-
// const sourcePath = path.resolve('./source.txt')
// const destPath = path.resolve('./dest.txt')
//     const readStream = fs.createReadStream(sourcePath);
//     const writeStream =fs.createWriteStream(destPath);
//     readStream.pipe(writeStream);
//     writeStream.on('finish' , ()=>{
//         console.log('Finish Write');

//     })
//     readStream.on('error' , (err)=>{
//         console.log(`Err Reading`);

//     })
//     writeStream.on('error' , (err)=>{
//         console.log(`Err Writing`);

//     })

//3-
// const filePath = path.resolve('./data.txt.gz');
// const Gzip = createGzip();
// const readStream = fs.createReadStream(filePath)
// const WriteZibStream = fs.createWriteStream(filePath);
// readStream.pipe(Gzip).pipe(WriteZibStream);

//___________________________________________________________
//Part Tow


const filePathUsers = path.resolve("./users.json");

function readUsers() {
  const data = fs.readFileSync(filePathUsers, "utf8");
  return JSON.parse(data);
}

function writeUsers(users) {
  fs.writeFileSync(filePathUsers, JSON.stringify(users, null, 2));
}

const server = http.createServer((req, res) => {
 const {method , url} = req;

  // JSON response
  res.setHeader("Content-Type", "application/json");

  //  POST /user Add user

  if (method === "POST" && url === "/user") {
    let body = "";

    req.on("data", (chunk) => (body += chunk));

    req.on("end", () => {
      const newUser = JSON.parse(body);
      const users = readUsers();

      // check email is exist
      const exists = users.find((u) => u.email === newUser.email);
      if (exists) {
        res.end(JSON.stringify({ message: "Email already exists." }));
        return;
      }

      // Generate id
      newUser.id = users.length ? users[users.length - 1].id + 1 : 1;

      users.push(newUser);
      writeUsers(users);

      res.end(JSON.stringify({ message: "User added successfully." }));
    });
  }

  //  PATCH Update user
  else if (method === "PATCH" && url.startsWith("/user/")) {
    const id = Number(url.split("/")[2]);
    let body = "";

    req.on("data", (chunk) => (body += chunk));

    req.on("end", () => {
      const updateData = JSON.parse(body);
      const users = readUsers();

      const user = users.find((u) => u.id === id);

      if (!user) {
        res.end(JSON.stringify({ message: "User ID not found." }));
        return;
      }

      // update fields
      if (updateData.name) user.name = updateData.name;
      if (updateData.age) user.age = updateData.age;
      if (updateData.email) user.email = updateData.email;

      writeUsers(users);

      res.end(JSON.stringify({ message: "User updated successfully." }));
    });
  }

  // DELETE /user/id
  else if (method === "DELETE" && url.startsWith("/user/")) {
    const id = Number(url.split("/")[2]);

    const users = readUsers();
    const index = users.findIndex((u) => u.id === id);

    if (index === -1) {
      res.end(JSON.stringify({ message: "User ID not found." }));
      return;
    }

    users.splice(index, 1);
    writeUsers(users);

    res.end(JSON.stringify({ message: "User deleted successfully." }));
  }

  // GET all users
  else if (method === "GET" && url === "/user") {
    const users = readUsers();
    res.end(JSON.stringify(users));
  }

  //GET /user/:id
  else if (method === "GET" && url.startsWith("/user/")) {
    const id = Number(url.split("/")[2]);
    const users = readUsers();

    const user = users.find((u) => u.id === id);

    if (!user) {
      res.end(JSON.stringify({ message: "User ID not found." }));
      return;
    }

    res.end(JSON.stringify(user));
  }

  // Invalid Route
  else {
    res.end(JSON.stringify({ message: "Route not found." }));
  }
});

server.listen(3000, () => console.log("Server running on port 3000"));
// Part3 Node Internals 
/*
1. What is the Node.js Event Loop? (0.5 Grade)
هو الية في الجافاسكريبت تقوم بتنفيذ المهام الغير متزامنة في single thread  يستخدم الـ Event Loop لتنفيذ عمليات مثل قراءة الملفات، طلبات الشبكة، أو استعلامات قواعد البيانات بشكل غير متزامن دون إيقاف تنفيذ الكود الرئيسي هذا يسمح لـ Node.js بالتعامل مع عديد من العمليات في نفس الوقت بكفاءة، على الرغم من أن هناك thread واحد فقط، مما يجعله ممتاز لتطبيقات الشبكة القابلة للتوسع

2. What is Libuv and What Role Does It Play in Node.js? (0.5 Grade)
**Libuv:** مكتبة في Node.js تدير العمليات غير المتزامنة مثل I/O وThread Pool وTimers، وهي المسؤولة عن تشغيل الـ Event Loop وجعل Node.js قادر على التعامل مع مهام كثيرة بكفاءة على thread واحد.

3. How Does Node.js Handle Asynchronous Operations Under the Hood? (0.5 Grade)
Node.js يتعامل مع العمليات غير المتزامنة عن طريق إرسالها للنظام أو Thread Pool، وعند انتهاء العملية يضع الـ callback في Event Queue، ثم يقوم الـ Event Loop بتنفيذها على thread الرئيسي بدون حظر البرنامج.

4. What is the Difference Between the Call Stack, Event Queue, and Event Loop in Node.js? (0.5 Grade)


Call Stack: المكان اللي ينفذ فيه الكود بشكل متتابع على الثريد الرئيسي.

Event Queue: قائمة الانتظار اللي توضع فيها الـ callbacks بعد انتهاء العمليات غير المتزامنة.

Event Loop: الآلية اللي تراقب الـ Call Stack وتنقل الـ callbacks من الـ Event Queue لتنفيذها على الثريد الرئيسي.

5. What is the Node.js Thread Pool and How to Set the Thread Pool Size? (0.5 Grade)
Node.js Thread Pool: مجموعة خيوط تستخدم لتنفيذ العمليات الثقيلة أو غير المتزامنة مثل I/O وCrypto، لتجنب حظر الثريد الرئيسي.
تغيير الحجم: عن طريق المتغير البيئي UV_THREADPOOL_SIZE قبل تشغيل التطبيق، مثال: UV_THREADPOOL_SIZE=8 node app.js.


6. How Does Node.js Handle Blocking and Non-Blocking Code Execution? (0.5 Grade)

Node.js ينفذ الكود Blocking مباشرة على الثريد الرئيسي ويوقف باقي الكود، أما الكود Non-Blocking فيتم إرساله للنظام أو Thread Pool ويُعاد تنفيذه لاحقًا عبر Event Loop بدون حظر الثريد الرئيسي.
*/