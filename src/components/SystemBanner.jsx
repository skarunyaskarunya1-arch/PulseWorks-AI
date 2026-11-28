
import { useEffect, useState } from "react";
import { Activity, Clock } from "lucide-react";

export default function SystemBanner({ status = "operational" }) {
  const [dateTime, setDateTime] = useState(new Date());

  useEffect(() => {
    const timer = setInterval(() => {
      setDateTime(new Date());
    }, 1000);

    return () => clearInterval(timer);
  }, []);

  const statuses = {
    operational: {
      message: "All systems operational",
      color: "#A8C9A5",
    },
    maintenance: {
      message: "Scheduled maintenance",
      color: "#C49A50",
    },
    outage: {
      message: "System disruption detected",
      color: "#E08B78",
    },
  };

  const currentStatus = statuses[status] || statuses.operational;

  return (
    <div className="flex flex-wrap items-center justify-between gap-3 bg-[#35483B] px-6 py-3 text-xs text-[#F2EFE7]">
      <div className="flex items-center gap-2">
        <Activity size={16} />
        <strong className="text-sm">PulseWorks AI</strong>
        <span className="text-white/50">|</span>
        <span>{import.meta.env.MODE} environment</span>
      </div>

      <div className="flex flex-wrap items-center gap-4">
        <span className="flex items-center gap-2">
          <span
            className="h-2 w-2 rounded-full"
            style={{ backgroundColor: currentStatus.color }}
          />
          {currentStatus.message}
        </span>

        <span className="flex items-center gap-2 text-white/75">
          <Clock size={14} />
          {dateTime.toLocaleString()}
        </span>
      </div>
    </div>
  );
}
