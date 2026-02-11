// dep placeholder

export const validateDependencies = (tasks) => {
  if (!Array.isArray(tasks)) {
    throw new Error("Tasks must be an array.");
  }
  
  const ids = tasks.map(t => t.id);

  for (let t of tasks) {
    t.validated_dependencies = t.dependencies.filter(d => ids.includes(d) && d !== t.id);
  }

  return tasks;
};
