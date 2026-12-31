const BASE_URL = "http://localhost:3030/api/v1";

const EZAT_TOKEN =
  "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpZCI6ImNtbzhxd2ttczAwMDB0cDVveTRjczdtOTciLCJlbWFpbCI6ImV6YXRAZ21haWwuY29tIiwicm9sZSI6IkNMSUVOVCIsImlhdCI6MTc5ODcxOTEyMywiZXhwIjoxNzk4ODA1NTIzfQ.N2Y7SFKZGxtXABy6i0x-mtX0V2WEiEiko9Q_PAyWipQ";
const ALI_TOKEN =
  "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpZCI6ImNtdnMzdmF3YTAwMDB0cDdrd3JtZzVnNXEiLCJlbWFpbCI6ImFsaUBnbWFpbC5jb20iLCJyb2xlIjoiQ0xJRU5UIiwiaWF0IjoxNzk4NzE5MTIyLCJleHAiOjE3OTg4MDU1MjJ9.5hCHJDuiXiHj1pcTQmmSgBGk9hrrNfK9QIeyZb4jDxg";

const appointmentData = {
  doctorId: "cmvs69m1d0002tpiwn1rn53h4",
  date: "2027-01-01",
  startTime: "12:00",
};

if (!EZAT_TOKEN || !ALI_TOKEN) {
  throw new Error("Missing access tokens in environment variables");
}

const createAppointment = async (name: string, accessToken: string) => {
  const response = await fetch(`${BASE_URL}/appointments`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${accessToken}`,
    },
    body: JSON.stringify(appointmentData),
  });

  const responseBody = await response.text();

  let data;

  try {
    data = JSON.parse(responseBody);
  } catch {
    data = responseBody;
  }

  return {
    name,
    status: response.status,
    success: response.ok,
    data,
  };
};

const runRaceConditionTest = async () => {
  console.log("Starting appointment race condition test...\n");

  const results = await Promise.all([
    createAppointment("Ezat", EZAT_TOKEN),
    createAppointment("Ali", ALI_TOKEN),
  ]);

  console.log("\n========== RESULTS ==========\n");

  results.forEach((result) => {
    console.log(`Patient: ${result.name}`);
    console.log(`HTTP Status: ${result.status}`);
    console.log("Response:", JSON.stringify(result.data, null, 2));
    console.log("-----------------------------");
  });

  const successfulRequests = results.filter((result) => result.success);

  const conflictRequests = results.filter((result) => result.status === 409);

  console.log("\n========== TEST SUMMARY ==========\n");

  if (successfulRequests.length === 1 && conflictRequests.length === 1) {
    console.log("PASS: Race condition handled correctly.");
    console.log("One appointment created and one request rejected.");
  } else {
    console.log("FAIL: Unexpected race condition result.");
    console.log(`Successful requests: ${successfulRequests.length}`);
    console.log(`Conflict requests: ${conflictRequests.length}`);
  }
};

runRaceConditionTest().catch((error) => {
  console.error("Race condition test failed:", error);
  process.exitCode = 1;
});
