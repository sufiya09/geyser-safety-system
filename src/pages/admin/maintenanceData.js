
export const maintenanceRecords = [
  {
    id: "MNT-1001",
    title: "Temperature Sensor Inspection",
    deviceId: "GYS-1001",
    deviceName: "AquaHeat Main Geyser",
    company: "AquaHeat Technologies",
    user: "Rahul Sharma",
    location: "Hyderabad",
    technician: "AquaHeat Service Team",
    type: "Preventive",
    priority: "High",
    status: "Scheduled",
    scheduledDate: "2027-01-02",
    completedDate: "",
    description:
      "Inspect the temperature sensor and verify that readings are being reported correctly.",
    createdAt: "2026-12-28",
  },
  {
    id: "MNT-1002",
    title: "Pressure Monitoring Check",
    deviceId: "GYS-1002",
    deviceName: "ThermoCare Home Geyser",
    company: "ThermoCare Solutions",
    user: "Priya Reddy",
    location: "Secunderabad",
    technician: "ThermoCare Support",
    type: "Inspection",
    priority: "Medium",
    status: "In Progress",
    scheduledDate: "2026-12-30",
    completedDate: "",
    description:
      "Inspect the pressure monitoring system and check the device's reported readings.",
    createdAt: "2026-12-27",
  },
  {
    id: "MNT-1003",
    title: "Device Connectivity Inspection",
    deviceId: "GYS-1003",
    deviceName: "PureHeat Smart Geyser",
    company: "PureHeat Systems",
    user: "Arjun Khan",
    location: "Warangal",
    technician: "PureHeat Technical Team",
    type: "Repair",
    priority: "High",
    status: "Pending",
    scheduledDate: "2027-01-03",
    completedDate: "",
    description:
      "Investigate the device communication issue and verify connectivity after inspection.",
    createdAt: "2026-12-29",
  },
  {
    id: "MNT-1004",
    title: "Routine Device Check",
    deviceId: "GYS-1004",
    deviceName: "Vertex Smart Geyser",
    company: "Vertex Appliances",
    user: "Ananya Rao",
    location: "Hyderabad",
    technician: "Vertex Service Team",
    type: "Preventive",
    priority: "Low",
    status: "Completed",
    scheduledDate: "2026-12-26",
    completedDate: "2026-12-26",
    description:
      "Routine inspection record for the device and its monitoring components.",
    createdAt: "2026-12-24",
  },
];

export const getMaintenanceById = (id) =>
  maintenanceRecords.find(
    (record) => record.id.toLowerCase() === String(id).toLowerCase()
  );
