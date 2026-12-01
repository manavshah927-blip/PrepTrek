export const TARGET_COURSES = [
  { value: 'MBA', label: 'MBA' },
  { value: 'MSC', label: 'MSC' },
  { value: 'MCA', label: 'MCA' },
  { value: 'BCA', label: 'BCA' },
  { value: 'BBA', label: 'BBA' },
  { value: 'BSC', label: 'BSC' },
  { value: 'BTech', label: 'BTech' },
  { value: 'Other', label: 'Other' },
];

export const fetchSubjectsForCourse = async (api, course) => {
  const params = course && course !== 'Other' ? { course } : {};
  const res = await api.get('/subjects', { params });
  return res.data?.success ? res.data.subjects || [] : [];
};
