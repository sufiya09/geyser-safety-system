
import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Building2,
  ArrowRight,
  ShieldCheck,
  Droplets,
  Plus,
  Minus,
} from "lucide-react";

const geyserCompanies = [
  { name: "AO Smith", description: "Water heating solutions" },
  { name: "Racold", description: "Water heater systems" },
  { name: "Havells", description: "Home water heating" },
  { name: "Bajaj", description: "Water heating appliances" },
  { name: "V-Guard", description: "Water heater solutions" },
  { name: "Other", description: "Another geyser brand" },
];

export default function CompanySelection() {
  const navigate = useNavigate();
  const [selectedCompany, setSelectedCompany] = useState("");
  const [geyserCount, setGeyserCount] = useState(1);
  const [otherCompany, setOtherCompany] = useState("");

  const handleContinue = () => {
    const company = selectedCompany === "Other"
      ? otherCompany.trim()
      : selectedCompany;

    if (!company) {
      alert("Please select or enter your geyser company.");
      return;
    }

    localStorage.setItem(
      "geyserSetup",
      JSON.stringify({
        company,
        geyserCount,
      })
    );

    navigate("/user/dashboard");
  };

  return (
    <main className="gg-selection-page">
      <header className="gg-selection-header">
        <div className="gg-selection-brand">
          <ShieldCheck size={28} />
          <span>GEYSERGUARD</span>
        </div>
        <span>USER SETUP</span>
      </header>

      <section className="gg-selection-content">
        <div className="gg-selection-intro">
          <span className="gg-eyebrow">PERSONAL MONITORING SETUP</span>
          <h1>Let's set up your geyser profile.</h1>
          <p>
            Select your geyser brand and tell us how many geysers
            you want to monitor at home.
          </p>
        </div>

        <section className="gg-selection-section">
          <div className="gg-selection-section-heading">
            <span className="gg-selection-number">01</span>
            <div>
              <h2>Select your geyser company</h2>
              <p>Choose the brand of your water heater.</p>
            </div>
          </div>

          <div className="gg-brand-grid">
            {geyserCompanies.map((company) => (
              <button
                type="button"
                key={company.name}
                onClick={() => setSelectedCompany(company.name)}
                className={`gg-brand-option ${
                  selectedCompany === company.name ? "selected" : ""
                }`}
              >
                <span className="gg-brand-icon">
                  <Droplets size={23} />
                </span>
                <strong>{company.name}</strong>
                <small>{company.description}</small>
                {selectedCompany === company.name && (
                  <ShieldCheck size={18} className="gg-brand-check" />
                )}
              </button>
            ))}
          </div>

          {selectedCompany === "Other" && (
            <input
              className="gg-other-company"
              placeholder="Enter your geyser company name"
              value={otherCompany}
              onChange={(event) => setOtherCompany(event.target.value)}
            />
          )}
        </section>

        <section className="gg-selection-section gg-count-section">
          <div className="gg-selection-section-heading">
            <span className="gg-selection-number">02</span>
            <div>
              <h2>How many geysers do you have?</h2>
              <p>You can add individual device details later.</p>
            </div>
          </div>

          <div className="gg-count-control">
            <div className="gg-count-description">
              <Building2 size={27} />
              <div>
                <strong>Number of geysers</strong>
                <small>Devices in your home</small>
              </div>
            </div>

            <div className="gg-count-buttons">
              <button
                type="button"
                onClick={() => setGeyserCount(Math.max(1, geyserCount - 1))}
                aria-label="Decrease geyser count"
              >
                <Minus size={17} />
              </button>
              <strong>{geyserCount}</strong>
              <button
                type="button"
                onClick={() => setGeyserCount(Math.min(20, geyserCount + 1))}
                aria-label="Increase geyser count"
              >
                <Plus size={17} />
              </button>
            </div>
          </div>
        </section>

        <button
          type="button"
          className="gg-selection-continue"
          onClick={handleContinue}
        >
          Continue to Dashboard <ArrowRight size={18} />
        </button>

        <p className="gg-selection-footer">
          GEYSERGUARD · Intelligent Monitoring. Proactive Protection.
        </p>
      </section>
    </main>
  );
}
