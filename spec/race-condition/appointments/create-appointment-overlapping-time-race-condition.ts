const BASE_URL = "http://localhost:3030/api/v1";

const EZAT_TOKEN =
  "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpZCI6ImNtbzhxd2ttczAwMDB0cDVveTRjczdtOTciLCJlbWFpbCI6ImV6YXRAZ21haWwuY29tIiwicm9sZSI6IkNMSUVOVCIsImlhdCI6MTc5ODcxOTEyMywiZXhwIjoxNzk4ODA1NTIzfQ.N2Y7SFKZGxtXABy6i0x-mtX0V2WEiEiko9Q_PAyWipQ";
const ALI_TOKEN =
  "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpZCI6ImNtdnMzdmF3YTAwMDB0cDdrd3JtZzVnNXEiLCJlbWFpbCI6ImFsaUBnbWFpbC5jb20iLCJyb2xlIjoiQ0xJRU5UIiwiaWF0IjoxNzk4NzE5MTIyLCJleHAiOjE3OTg4MDU1MjJ9.5hCHJDuiXiHj1pcTQmmSgBGk9hrrNfK9QIeyZb4jDxg";

interface CreateAppointmentInput {
  doctorId: string;
  date: string;
  startTime: string;
}

interface TestResult {
  name: string;
  status: number;
  success: boolean;
  data: unknown;
  durationMs: number;
}

const doctorId = "cmvs69m1d0002tpiwn1rn53h4";
const date = "2027-01-01";

const appointmentDataEzat: CreateAppointmentInput = {
  doctorId,
  date,
  startTime: "12:30",
};

const appointmentDataAli: CreateAppointmentInput = {
  doctorId,
  date,
  startTime: "12:15",
};

if (!EZAT_TOKEN || !ALI_TOKEN) {
  throw new Error("Missing access tokens in environment variables.");
}

const createAppointment = async (
  name: string,
  accessToken: string,
  appointmentData: CreateAppointmentInput,
): Promise<TestResult> => {
  const start = performance.now();

  const response = await fetch(`${BASE_URL}/appointments`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${accessToken}`,
    },
    body: JSON.stringify(appointmentData),
  });

  const responseBody = await response.text();

  let data: unknown;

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
    durationMs: Math.round(performance.now() - start),
  };
};

const runRaceConditionTest = async (): Promise<void> => {
  console.log("====================================");
  console.log(" APPOINTMENT OVERLAPPING RACE TEST");
  console.log("====================================");

  console.log("\nTest data:");
  console.log(`Doctor: ${doctorId}`);
  console.log(`Date: ${date}`);
  console.log("Ezat: 12:30 - 13:00");
  console.log("Ali:  12:15 - 12:45");

  console.log("\nSending concurrent requests...\n");

  const results = await Promise.all([
    createAppointment("Ezat", EZAT_TOKEN, appointmentDataEzat),
    createAppointment("Ali", ALI_TOKEN, appointmentDataAli),
  ]);

  console.log("========== RESULTS ==========\n");

  results.forEach((result) => {
    console.log(`Patient: ${result.name}`);
    console.log(`HTTP Status: ${result.status}`);
    console.log(`Duration: ${result.durationMs} ms`);
    console.log("Response:", JSON.stringify(result.data, null, 2));
    console.log("-----------------------------");
  });

  const successfulRequests = results.filter((result) => result.status === 201);

  const conflictRequests = results.filter((result) => result.status === 409);

  console.log("\n========== TEST SUMMARY ==========\n");

  if (successfulRequests.length === 1 && conflictRequests.length === 1) {
    console.log("PASS: Overlapping race condition handled correctly.");
    console.log("Exactly one appointment was created.");
    console.log("The overlapping request was rejected.");
  } else {
    console.error("FAIL: Unexpected test result.");
    console.error(`201 responses: ${successfulRequests.length}`);
    console.error(`409 responses: ${conflictRequests.length}`);
  }
};

runRaceConditionTest().catch((error: unknown) => {
  console.error("Race condition test failed:", error);
  process.exitCode = 1;
});
