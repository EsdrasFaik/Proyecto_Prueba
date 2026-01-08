import { useMemo } from "react";

const TimePicker30Min = ({ value, onChange, disabled }) => {
  const timeOptions = useMemo(() => {
    const options = [];
   
    for (let hour = 8; hour <= 20; hour++) {
      options.push(`${hour.toString().padStart(2, '0')}:00`);
     
      if (hour !== 20) {
        options.push(`${hour.toString().padStart(2, '0')}:30`);
      }
    }
    return options;
  }, []);

  return (
    <select
      className="form-control"
      value={value}
      onChange={(e) => onChange(e.target.value)}
      disabled={disabled}
    >
      {timeOptions.map((time) => (
        <option key={time} value={time}>
          {time}
        </option>
      ))}
    </select>
  );
};

export default TimePicker30Min;