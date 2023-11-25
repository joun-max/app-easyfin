import React from "react";

import icon from "@/images/icon_104.svg";
import Image from "next/image";
import Accordion from "react-bootstrap/Accordion";

function Faqs() {
  return (
    <section className="py-5">
      <div className="container">
        <div className="row">
          <Accordion defaultActiveKey="0" className="accordion-style-two">
            {[1, 2, 3, 4, 5].map((item, i) => (
              <Accordion.Item eventKey={i} key={i}>
                <Accordion.Header as={"div"}>
                  How do you weigh different criteria in your process? #{i}
                </Accordion.Header>
                <Accordion.Body>
                  Duis aute irure dolor in reprehenderit in voluptate velit ess
                  dolore eu fugiat nulla pariatur. Excepteur sint occaecat cupid
                  non proident, sunt in culpa qui officia deserunt. Duis aute
                  irure dolor in reprehenderit in voluptate velit ess dolore eu
                  fugiat nulla pariatur. Excepteur sint occaecat cupid non
                  proident, sunt in culpa qui officia deserunt.
                </Accordion.Body>
              </Accordion.Item>
            ))}
          </Accordion>
        </div>
      </div>
    </section>
  );
}

export default Faqs;
