import React from "react";
import { CalendarClock, CircleCheck, Eye, Hourglass, Pencil, PieChart, Search, Star, Trash2, Trophy, UserRoundX } from "lucide-react";
import { Card, CardTitle, Pill } from "../ManagerDashboard/ui";
import FilterResetButton from "../../components/FilterResetButton";
import { DataTable, DetailDialog, Modal, ModalButtons, OrgStatCard, PageShell, PersonCell, SmallButton, Tabs, DonutPanel, MiniFacts, TextField } from "./Layout";
import StatCardPanel from "../../components/StatCardPanel";
import { TODAY, daysBetween } from "./data";
import type { Review } from "./data";
import { useOrg } from "./store";
import StyledSelect from "../EmployeeDashboard/components/StyledSelect";
import ConfirmationModal from "../../components/ConfirmationModal";

const STEPS = [["Self reviews close", "Dec 15, 2026"], ["Manager ratings due", "Dec 22, 2026"], ["Calibration & sign-off", "Dec 29, 2026"]] as const;
const statusTone = (s: Review["status"]) => (s === "Completed" ? "green" : s === "In Review" ? "blue" : "purple");
const REVIEW_STATUSES: readonly Review["status"][] = ["Completed", "In Review", "Not Started"];
const reviewStatusLabel = (status: Review["status"]) =>
  status === "Not Started"
    ? "Employee Pending"
    : status === "In Review"
      ? "Manager Pending"
      : "Completed";
const ratingFromGoals = (goals: number, goalsDone: number) =>
  goals > 0 ? Math.round((Math.min(goals, Math.max(0, goalsDone)) / goals) * 50) / 10 : 0;

type PerformanceProps = {
  employeeOnly?: boolean;
};

const Performance: React.FC<PerformanceProps> = ({ employeeOnly = false }) => {
  const { data, set, log, notify } = useOrg();
  const [department, setDepartment] = React.useState("");
  const [status, setStatus] = React.useState("");
  const [search, setSearch] = React.useState("");
  const [reviewView, setReviewView] = React.useState<"all" | "manager">("all");
  const [viewingReview, setViewingReview] = React.useState<Review | null>(null);
  const [managerReview, setManagerReview] = React.useState<Review | null>(null);
  const [managerReviewed, setManagerReviewed] = React.useState(false);
  const [editingReview, setEditingReview] = React.useState<Review | null>(null);
  const [reviewToDelete, setReviewToDelete] = React.useState<Review | null>(null);
  const [goalsDraft, setGoalsDraft] = React.useState("");
  const [goalsDoneDraft, setGoalsDoneDraft] = React.useState("");
  const [statusDraft, setStatusDraft] = React.useState<Review["status"]>("Not Started");
  const [editError, setEditError] = React.useState("");
  const employee = (id: string) => data.employees.find((e) => e.id === id);

  const reviews = employeeOnly
    ? data.reviews.filter((review) => data.employees.some((person) => person.id === review.employeeId))
    : data.reviews;
  const completed = reviews.filter((r) => r.status === "Completed");
  const rated = completed.filter((r) => r.rating !== null);
  const avg = rated.length ? rated.reduce((s, r) => s + (r.rating ?? 0), 0) / rated.length : null;
  const band = (min: number, max: number) => rated.filter((r) => (r.rating ?? 0) >= min && (r.rating ?? 0) < max).length;
  const bands = [["Excellent", band(4.5, 6), "#22B573", "4.5 – 5"], ["Good", band(3.5, 4.5), "#2F6BEA", "3.5 – 4.4"], ["Needs improvement", band(0, 3.5), "#F59E42", "below 3.5"]] as const;
  const rows = reviews.filter((r) => {
    const person = employee(r.employeeId);
    const matchesDepartment = !department || person?.department === department;
    const matchesStatus = !status || r.status === status;
    const matchesSearch = !search.trim() || `${person?.name ?? ""} ${r.employeeId}`.toLowerCase().includes(search.trim().toLowerCase());
    return matchesDepartment && matchesStatus && matchesSearch;
  });
  const visibleReviews = reviewView === "manager"
    ? rows.filter((review) => review.status !== "Not Started")
    : rows;
  const notStarted = reviews.filter((r) => r.status === "Not Started");
  const hasActiveFilters = Boolean(search.trim()) || Boolean(department) || Boolean(status);
  const draftGoals = Number(goalsDraft);
  const draftGoalsDone = Number(goalsDoneDraft);
  const calculatedRating =
    Number.isInteger(draftGoals) &&
    draftGoals > 0 &&
    Number.isInteger(draftGoalsDone) &&
    draftGoalsDone >= 0 &&
    draftGoalsDone <= draftGoals
      ? ratingFromGoals(draftGoals, draftGoalsDone)
      : null;

  const resetFilters = () => {
    setDepartment("");
    setStatus("");
    setSearch("");
  };

  const finalize = (r: Review) => {
    const e = employee(r.employeeId);
    const rating = ratingFromGoals(r.goals, r.goalsDone);
    set("reviews", (all) => all.map((x) => (x.employeeId === r.employeeId ? { ...x, status: "Completed", rating } : x)));
    if (status === "In Review") setStatus("");
    log(`Signed off ${e?.name ?? "an employee"}'s ${r.cycle} review at ${rating.toFixed(1)}`, "green");
    notify(`${e?.name}'s review signed off.`);
  };
  const openManagerReview = (review: Review) => {
    setManagerReview(review);
    setManagerReviewed(false);
  };
  const signOffReviewedItem = () => {
    if (!managerReview || !managerReviewed) return;
    finalize(managerReview);
    setManagerReview(null);
    setManagerReviewed(false);
  };
  const remind = (list: Review[]) => {
    if (!list.length) return;
    log(`Recorded employee review reminders for ${list.length} ${list.length === 1 ? "person" : "people"}`);
    notify(`Employee review reminder recorded for ${list.length} ${list.length === 1 ? "person" : "people"} to start their review.`);
  };
  const openReviewEditor = (review: Review) => {
    setEditingReview(review);
    setGoalsDraft(String(review.goals));
    setGoalsDoneDraft(String(review.goalsDone));
    setStatusDraft(review.status);
    setEditError("");
  };
  const saveReview = () => {
    if (!editingReview) return;
    const goals = Number(goalsDraft);
    const goalsDone = Number(goalsDoneDraft);
    if (!Number.isInteger(goals) || goals < 1) {
      setEditError("Goals must be a whole number greater than zero.");
      return;
    }
    if (!Number.isInteger(goalsDone) || goalsDone < 0 || goalsDone > goals) {
      setEditError("Completed goals must be between zero and total goals.");
      return;
    }
    const rating = ratingFromGoals(goals, goalsDone);
    set("reviews", (all) => all.map((review) =>
      review.employeeId === editingReview.employeeId
        ? { ...review, rating, goals, goalsDone, status: statusDraft }
        : review,
    ));
    log(`Updated ${employee(editingReview.employeeId)?.name ?? "an employee"}'s ${editingReview.cycle} performance review.`, "blue");
    notify("Performance review updated.");
    setEditingReview(null);
  };
  const confirmDeleteReview = () => {
    if (!reviewToDelete) return;
    set("reviews", (all) => all.filter((review) => review.employeeId !== reviewToDelete.employeeId));
    log(`Deleted ${employee(reviewToDelete.employeeId)?.name ?? "an employee"}'s ${reviewToDelete.cycle} performance review.`, "orange");
    notify("Performance review deleted.");
    setReviewToDelete(null);
  };

  return (
    <PageShell crumb="Performance" title="Performance Management" subtitle="Run review cycles and see how every team is doing." icon={Trophy}>
      <StatCardPanel className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <OrgStatCard label="Average Rating" value={avg === null ? "—" : `${avg.toFixed(1)} / 5`} sub={`${rated.length} completed reviews`} icon={Star} tone="orange" />
        <OrgStatCard label="Completed" value={completed.length} sub={`of ${reviews.length} reviews`} icon={CircleCheck} tone="green" />
        <OrgStatCard label="In Review" value={reviews.filter((r) => r.status === "In Review").length} sub="Waiting for sign-off" icon={Hourglass} tone="blue" />
        <OrgStatCard label="Not Started" value={notStarted.length} sub="Need a nudge" icon={UserRoundX} tone="purple" />
      </StatCardPanel>

      <div className="grid grid-cols-1 gap-5 xl:grid-cols-[1.6fr_1fr]">
        <Card>
          <CardTitle icon={CalendarClock} title="H2 2026 Review Cycle" />
          <div className="mt-4">
            <div className="flex justify-between text-[12px]"><span className="text-[#617492]">Cycle progress</span><b>{reviews.length ? Math.round((completed.length / reviews.length) * 100) : 0}%</b></div>
            <div className="mt-1.5 h-2.5 overflow-hidden rounded-full bg-[#EEF2F7]"><div className="h-full rounded-full bg-[#1F63E8]" style={{ width: `${reviews.length ? (completed.length / reviews.length) * 100 : 0}%` }} /></div>
          </div>
          <ul className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-3">
            {STEPS.map(([label, date], i) => (
              <li key={label} className="rounded-lg bg-[#F8FAFD] p-3">
                <p className="text-[11px] font-bold text-[#2459A6]">Step {i + 1}</p>
                <p className="mt-1 text-[13px] font-bold">{label}</p>
                <p className="mt-0.5 text-[11px] text-[#8795AA]">{date}</p>
              </li>
            ))}
          </ul>
          <MiniFacts columns={4} items={[
            { label: "Reviews signed off", value: `${completed.length}/${reviews.length}`, hint: "Completed this cycle", color: "#169A5F" },
            { label: "Waiting on you", value: reviews.filter((r) => r.status === "In Review").length, hint: "Ready to sign off", color: "#2F6BEA" },
            { label: "Goals achieved", value: `${reviews.length ? Math.round((reviews.reduce((s, r) => s + r.goalsDone, 0) / reviews.reduce((s, r) => s + r.goals, 0)) * 100) : 0}%`, hint: "Across all employees" },
            { label: "Days to deadline", value: daysBetween(TODAY, "2026-12-29") - 1, hint: "Calibration · Dec 29" },
          ]} />
        </Card>
        <Card className="flex flex-col">
          <CardTitle icon={PieChart} title="Rating Distribution" />
          <p className="mt-1 text-[11px] text-[#617492]">
            {rated.length} rated reviews · grouped by score range
          </p>
          <DonutPanel
            segments={bands.map(([, value, color]) => ({ value, color }))}
            center={
              <div>
                <p className="text-[24px] font-extrabold leading-none">
                  {avg === null ? "—" : avg.toFixed(1)}
                </p>
                <p className="mt-1 text-[11px] font-bold">Avg rating</p>
                <p className="mt-0.5 text-[9px] text-[#8795AA]">{rated.length} rated</p>
              </div>
            }
            legend={bands.map(([label, value, color, range]) => {
              const share = rated.length ? Math.round((value / rated.length) * 100) : 0;
              return {
                label,
                value: `${value} · ${share}%`,
                color,
                hint: `${range} range · ${value} ${value === 1 ? "review" : "reviews"}`,
              };
            })}
          />
        </Card>
      </div>

      <Card>
        <CardTitle
          icon={Trophy}
          title={reviewView === "manager" ? "Manager Review Queue" : "Employee Reviews"}
        />
        <div className="mt-3">
          <Tabs
            tabs={[
              ["all", `Employee Review (${reviews.filter((review) => review.status === "Not Started").length})`],
              ["manager", `Manager Review (${reviews.filter((review) => review.status === "In Review").length})`],
            ] as const}
            value={reviewView}
            onChange={(nextView) => {
              setReviewView(nextView);
              setStatus("");
            }}
          />
        </div>
        <p className="mt-2 text-[11px] text-[#617492]">
          {reviewView === "manager"
            ? "Submitted reviews need manager sign-off; completed reviews remain here as done."
            : "All employee reviews appear here: remind employees who have not started, track manager review, and see completed reviews."}
        </p>
        <div className="mt-4 grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-[minmax(190px,1fr)_minmax(170px,1fr)_minmax(220px,1.3fr)_auto]">
          <StyledSelect
            value={department}
            onChange={setDepartment}
            options={[
              { value: "", label: "All Departments" },
              ...data.departments.map((item) => ({ value: item.name, label: item.name })),
            ]}
            ariaLabel="Filter reviews by department"
            triggerClassName="!h-[42px] !rounded-lg !border-slate-200 !py-2.5 !pl-3 !pr-10 !text-sm !font-medium !shadow-none"
          />
          <StyledSelect
            value={status}
            onChange={setStatus}
            options={[
              { value: "", label: "All Status" },
              ...REVIEW_STATUSES.map((reviewStatus) => ({
                value: reviewStatus,
                label: reviewStatusLabel(reviewStatus),
              })),
            ]}
            ariaLabel="Filter reviews by status"
            triggerClassName="!h-[42px] !rounded-lg !border-slate-200 !py-2.5 !pl-3 !pr-10 !text-sm !font-medium !shadow-none"
          />
          <label className="relative block">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
            <input
              type="search"
              placeholder="Search employee..."
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              aria-label="Search performance reviews by employee"
              className="h-[42px] w-full rounded-lg border border-gray-200 bg-white py-2.5 pl-9 pr-3 text-sm outline-none focus:border-blue-500"
            />
          </label>
          <FilterResetButton onClick={resetFilters} disabled={!hasActiveFilters} />
        </div>
        <DataTable<Review>
          rows={visibleReviews}
          rowKey={(r) => r.employeeId}
          noun="reviews"
          pageSize={6}
          scrollAll
          maxHeight="372px"
          empty="No reviews match these filters."
          columns={[
            { label: "Employee", render: (r) => <PersonCell name={employee(r.employeeId)?.name ?? "Former employee"} sub={employee(r.employeeId)?.designation} /> },
            { label: "Department", render: (r) => employee(r.employeeId)?.department ?? "—" },
            {
              label: "Goals",
              render: (r) => (
                <div className="w-32">
                  <div className="flex justify-between text-[11px] text-[#617492]"><span>{r.goalsDone}/{r.goals} done</span></div>
                  <div className="mt-1 h-2 overflow-hidden rounded-full bg-[#EEF2F7]"><div className="h-full rounded-full bg-[#22B573]" style={{ width: `${(r.goalsDone / r.goals) * 100}%` }} /></div>
                </div>
              ),
            },
            { label: "Rating", render: (r) => (r.rating === null ? <span className="text-[#8795AA]">—</span> : <span className="inline-flex items-center gap-1 font-bold"><Star size={13} className="fill-[#F59E42] text-[#F59E42]" />{r.rating.toFixed(1)}</span>) },
            {
              label: "Status",
              render: (r) => (
                <Pill text={reviewStatusLabel(r.status)} tone={statusTone(r.status)} />
              ),
            },
            {
              label: "Next Step",
              render: (r) => (
                reviewView === "manager"
                  ? r.status === "In Review"
                    ? <SmallButton tone="solid" onClick={() => openManagerReview(r)}>Review</SmallButton>
                    : <span className="text-[12px] font-semibold text-emerald-700">Done</span>
                  : r.status === "Not Started"
                    ? <SmallButton onClick={() => remind([r])}>Remind</SmallButton>
                    : r.status === "In Review"
                      ? <span className="text-[11px] font-semibold text-blue-700">Awaiting manager</span>
                      : <span className="text-[12px] font-semibold text-emerald-700">Done</span>
              ),
            },
            {
              label: "Record Actions",
              render: (review) => (
                <div className="flex items-center justify-center gap-1">
                  <button
                    type="button"
                    title="View review"
                    aria-label={`View review for ${employee(review.employeeId)?.name ?? review.employeeId}`}
                    onClick={() => setViewingReview(review)}
                    className="rounded-lg border border-blue-100 p-2 text-blue-700 transition hover:bg-blue-50"
                  >
                    <Eye size={14} />
                  </button>
                  <button
                    type="button"
                    title="Edit review"
                    aria-label={`Edit review for ${employee(review.employeeId)?.name ?? review.employeeId}`}
                    onClick={() => openReviewEditor(review)}
                    className="rounded-lg border border-blue-100 p-2 text-blue-700 transition hover:bg-blue-50"
                  >
                    <Pencil size={14} />
                  </button>
                  <button
                    type="button"
                    title="Delete review"
                    aria-label={`Delete review for ${employee(review.employeeId)?.name ?? review.employeeId}`}
                    onClick={() => setReviewToDelete(review)}
                    className="rounded-lg border border-rose-100 p-2 text-rose-600 transition hover:bg-rose-50"
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              ),
            },
          ]}
        />
      </Card>
      {viewingReview && (
        <DetailDialog
          title={employee(viewingReview.employeeId)?.name ?? "Former employee"}
          subtitle={`${viewingReview.cycle} · ${employee(viewingReview.employeeId)?.designation ?? "Employee review"}`}
          rows={[
            ["Employee ID", viewingReview.employeeId],
            ["Department", employee(viewingReview.employeeId)?.department ?? "—"],
            ["Goals achieved", `${viewingReview.goalsDone} of ${viewingReview.goals}`],
            ["Rating", viewingReview.rating === null ? "Not rated" : `${viewingReview.rating.toFixed(1)} / 5`],
            ["Review status", viewingReview.status],
          ]}
          onClose={() => setViewingReview(null)}
        />
      )}
      {managerReview && (
        <Modal
          title="Manager review"
          icon={Trophy}
          onClose={() => {
            setManagerReview(null);
            setManagerReviewed(false);
          }}
          footer={
            <>
              <button
                type="button"
                onClick={() => {
                  setManagerReview(null);
                  setManagerReviewed(false);
                }}
                className="h-10 rounded-lg border border-slate-300 bg-white px-4 text-sm font-semibold text-slate-600 transition hover:bg-slate-50"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={!managerReviewed}
                onClick={signOffReviewedItem}
                className="h-10 rounded-lg bg-gradient-to-r from-[#0B1F4D] to-[#1D5BFF] px-4 text-sm font-semibold text-white transition hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-50"
              >
                Sign off review
              </button>
            </>
          }
        >
          <div className="space-y-4">
            <p className="text-[13px] text-[#617492]">
              Review the employee&apos;s goal progress and calculated rating before signing off.
            </p>
            <div className="grid grid-cols-2 gap-3">
              <div className="rounded-lg bg-white p-3">
                <p className="text-[11px] text-[#8795AA]">Employee</p>
                <p className="mt-1 text-[13px] font-bold text-[#10284A]">
                  {employee(managerReview.employeeId)?.name ?? "Former employee"}
                </p>
              </div>
              <div className="rounded-lg bg-white p-3">
                <p className="text-[11px] text-[#8795AA]">Review cycle</p>
                <p className="mt-1 text-[13px] font-bold text-[#10284A]">{managerReview.cycle}</p>
              </div>
              <div className="rounded-lg bg-white p-3">
                <p className="text-[11px] text-[#8795AA]">Goals achieved</p>
                <p className="mt-1 text-[13px] font-bold text-[#10284A]">
                  {managerReview.goalsDone} of {managerReview.goals}
                </p>
              </div>
              <div className="rounded-lg bg-blue-50 p-3">
                <p className="text-[11px] text-blue-700">Calculated rating</p>
                <p className="mt-1 text-[16px] font-extrabold text-blue-900">
                  {ratingFromGoals(managerReview.goals, managerReview.goalsDone).toFixed(1)} / 5
                </p>
              </div>
            </div>
            <label className="flex cursor-pointer items-start gap-2.5 rounded-lg border border-blue-100 bg-white p-3 text-[12px] font-medium leading-5 text-[#40577A]">
              <input
                type="checkbox"
                checked={managerReviewed}
                onChange={(event) => setManagerReviewed(event.target.checked)}
                className="mt-1 accent-blue-700"
              />
              I have reviewed the employee&apos;s goals and progress.
            </label>
          </div>
        </Modal>
      )}
      {editingReview && (
        <Modal
          title="Edit performance review"
          icon={Trophy}
          onClose={() => setEditingReview(null)}
          footer={
            <ModalButtons
              onCancel={() => setEditingReview(null)}
              onSubmit={saveReview}
              submitLabel="Save changes"
            />
          }
        >
          <div className="space-y-4">
            <p className="text-[13px] text-[#617492]">
              Update the review for{" "}
              <span className="font-bold text-[#10284A]">
                {employee(editingReview.employeeId)?.name ?? "Former employee"}
              </span>.
            </p>
            {editError && <p role="alert" className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-[12px] font-semibold text-rose-700">{editError}</p>}
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <TextField label="Total goals" type="number" value={goalsDraft} onChange={setGoalsDraft} />
              <TextField label="Goals completed" type="number" value={goalsDoneDraft} onChange={setGoalsDoneDraft} />
              <div className="rounded-lg border border-blue-100 bg-blue-50 px-3 py-2">
                <p className="text-[12px] font-semibold text-[#4B5F7D]">Calculated rating</p>
                <p className="mt-1 text-lg font-extrabold text-[#1D4ED8]">
                  {calculatedRating === null ? "—" : `${calculatedRating.toFixed(1)} / 5`}
                </p>
                <p className="mt-0.5 text-[11px] text-[#617492]">
                  Goals achieved ÷ total goals × 5
                </p>
              </div>
              <label className="block">
                <span className="text-[12px] font-semibold text-[#4B5F7D]">Review status</span>
                <StyledSelect
                  value={statusDraft}
                  onChange={(value) => {
                    const nextStatus = REVIEW_STATUSES.find((item) => item === value);
                    if (nextStatus) setStatusDraft(nextStatus);
                  }}
                  options={REVIEW_STATUSES.map((reviewStatus) => ({
                    value: reviewStatus,
                    label: reviewStatusLabel(reviewStatus),
                  }))}
                  ariaLabel="Set performance review status"
                  triggerClassName="!mt-1.5 !h-10 !rounded-lg !border-[#DCE6F7] !py-2 !pl-3 !pr-10 !text-[13px] !font-medium !shadow-none"
                />
              </label>
            </div>
          </div>
        </Modal>
      )}
      {reviewToDelete && (
        <ConfirmationModal
          eyebrow="Performance management"
          subtitle={employee(reviewToDelete.employeeId)?.name ?? reviewToDelete.employeeId}
          message={<>Delete this {reviewToDelete.cycle} performance review? The employee record will remain unchanged.</>}
          confirmLabel="Delete review"
          icon={Trash2}
          onCancel={() => setReviewToDelete(null)}
          onConfirm={confirmDeleteReview}
        />
      )}
    </PageShell>
  );
};

export default Performance;
