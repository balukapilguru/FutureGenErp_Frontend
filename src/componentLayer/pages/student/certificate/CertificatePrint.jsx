import React, { useEffect, useState, useRef } from "react";
import "../../../../assets/css/CertificatePrint.css";
import sign from "../../../../assets/images/certificate_images/Director_Signature.png";
import accreditationLogos from "../../../../assets/images/certificate_images/CourseCert_Accreditation_Logos.png";
import fgLogo from "../../../../assets/images/certificate_images/CourseCert_FG_Logo.png";
import { useReactToPrint } from "react-to-print";
import { useParams } from "react-router-dom";
import Button from "../../../components/button/Button";
import { MdLocalPrintshop } from "react-icons/md";
import BackButton from "../../../components/backbutton/BackButton";
import QRCode from "qrcode.react";
import { ERPApi } from "../../../../serviceLayer/interceptor.jsx";
import { useLoaderData } from "react-router-dom";
export const certificatePrintLoader = async({params}) => {
  try {
    const { data, status } = await ERPApi.get(
      `/sc/getstudentcertificate/${params?.id}`
    );
    if (status === 200) {
      const studentData = data?.student
      return { studentData };
    }
  } catch (error) {
    console.error("Error fetching student data:", error);
  }

}



const CertificatePrint = () => {
  const componentRef = useRef();

  const handlePrint = useReactToPrint({
    content: () => componentRef.current,
    // Print on the named "course-certificate" page (A4 portrait, no margins,
    // defined in CertificatePrint.css). In production all CSS is bundled
    // together and plain @page rules from other prints (e.g. the landscape
    // Internship certificate) would otherwise split this into 2 pages.
    pageStyle: `
      @page course-certificate { size: A4 portrait !important; margin: 0 !important; }
      html, body { page: course-certificate; margin: 0 !important; padding: 0 !important; }
    `,
  });

  //const [certificatePrint, setCertificatePrint] = useState("");
  const data =  useLoaderData()
  const certificatePrint = data?.studentData
  const { id } = useParams();
  const currentDate = new Date();
  const formattedDate = currentDate.toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  });

  // useEffect(() => {
  //   const fetchData = async () => {
  //     if (id) {
  //       try {
  //         const { data, status } = await ERPApi.get(
  //           `${import.meta.env.VITE_API_URL}/sc/getstudentcertificate/${id}`
  //         );
  //         if (status === 200) {
  //           setCertificatePrint(data?.student);
  //         }
  //       } catch (error) {}
  //     }
  //   };
  //   fetchData();
  // }, [id]);

  const formatDate = (dateString) => {
    if (!dateString) return "";
    const date = new Date(dateString);
    const day = String(date.getDate()).padStart(2, "0");
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const year = date.getFullYear();
    return `${day}.${month}.${year}`;
  };

  const getNameFontSize = (nameLength) => {
    if (nameLength <= 30) {
      return "30px"; // Standard font size for shorter names
    } else if (nameLength <= 50) {
      return "24px"; // Slightly smaller font size for medium-length names
    } else {
      return "18px"; // Smaller font size for longer names
    }
  };


  return (
    <div>
      <BackButton heading="Certificate" content="Back" />
      <div className="text-end p-3">
        <Button className="btn btn_primary me-2" onClick={handlePrint}>
          <MdLocalPrintshop /> Print
        </Button>
      </div>
      <div className="cert-page-wrap" ref={componentRef}>
        {certificatePrint && (
          <div className="cert-outer-box">
            <div className="cert-sheet">
              <div className="cert-inner-box">
                <div className="cert-content-top">
                  <img src={fgLogo} alt="Future Gen Technologies" className="cert-logo-img" />

                  <h1 className="cert-title">
                    COURSE COMPLETION
                    <br />
                    CERTIFICATE
                  </h1>

                  <p className="cert-certify-text">This is to certify that</p>

                  <div className="cert-name-section">
                    <h2
                      className="cert-student-name"
                      style={{ fontSize: getNameFontSize(certificatePrint?.name?.length || 0) }}
                    >
                      {certificatePrint?.name?.toUpperCase()}
                    </h2>
                  </div>

                  <p className="cert-body-text">
                    has successfully completed the{" "}
                    <strong>{certificatePrint?.courses?.toUpperCase()}</strong> course
                    during the period of{" "}
                    <strong>
                      {formatDate(certificatePrint?.certificate_status?.[0]?.courseStartDate)}
                    </strong>{" "}
                    to{" "}
                    <strong>
                      {formatDate(certificatePrint?.certificate_status?.[0]?.courseEndDate)}
                    </strong>{" "}
                    and has successfully fulfilled the requirements of the prescribed
                    training program, including practical training, hands-on exercises,
                    and project-oriented learning.
                  </p>

                  <p className="cert-id-text">
                    Certificate ID: {certificatePrint?.registrationnumber}
                  </p>

                  <div className="cert-sign-row">
                    <div className="cert-sign-block">
                      <div className="cert-sign-value">
                        {formatDate(certificatePrint?.certificate_status?.[0]?.issuedDate)}
                      </div>
                      <div className="cert-sign-line"></div>
                      <div className="cert-sign-label">Date of Issue:</div>
                    </div>
                    <div className="cert-sign-block">
                      <img src={sign} alt="Director Signature" className="cert-sign-img" />
                      <div className="cert-sign-line"></div>
                      <div className="cert-sign-label">Director</div>
                    </div>
                  </div>
                </div>

                <img
                  src={accreditationLogos}
                  alt="NSDC, ISO 9001:2015, nasscom, MSME, Skill India"
                  className="cert-bottom-logos"
                />
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default CertificatePrint;
