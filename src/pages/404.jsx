import React from "react";
import Link from "next/link";

function Index() {
  return (
    <div className="text-center d-flex flex-column" style={{ height: "70vh" }}>
      <div className="col-xxl-6 col-lg-7 m-auto">
        <h3 className="h2 ">Hoppla...Etwas geht schief.</h3>
        <p>DIE VON IHNEN GEWÜNSCHTE SEITE KONNTE NICHT GEFUNDEN WERDEN</p>
        <Link href="/" className="btn btn-primary">
          Zurück zuhause
        </Link>
      </div>
    </div>
  );
}

export default Index;
