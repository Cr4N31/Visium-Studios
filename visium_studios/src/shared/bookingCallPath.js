export function bookingCallPath(project) {
  const search = new URLSearchParams();
  if (project?.trim()) search.set("project", project.trim());
  const query = search.toString();
  return query ? `/booking-call-form?${query}` : "/booking-call-form";
}
