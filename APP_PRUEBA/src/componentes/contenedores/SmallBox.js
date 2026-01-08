import React from 'react';

const SmallBox = ({ color, value, label, icon, link }) => {
  return (
    <div className={`col-lg-3 col-6`}>
      <div className={`small-box bg-${color}`}>
        <div className="inner">
          <h3>{value}</h3>
          <p>{label}</p>
        </div>
        <div className="icon">
          <i className={`ion ${icon}`}></i>
        </div>
        <a href={link} className="small-box-footer">
          More info <i className="fas fa-arrow-circle-right"></i>
        </a>
      </div>
    </div>
  );
};

export default SmallBox;
