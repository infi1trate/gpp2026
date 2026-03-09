import cloud1 from "@/assets/cloud1.png";
import cloud2 from "@/assets/cloud2.png";

interface Cloud {
  src: string;
  top: string;
  left: string;
  width: string;
  opacity: number;
  delay: string;
  duration: string;
}

const clouds: Cloud[] = [
  { src: cloud1, top: "5%", left: "90%", width: "180px", opacity: 0.18, delay: "0s", duration: "60s" },
  { src: cloud2, top: "12%", left: "70%", width: "120px", opacity: 0.22, delay: "-15s", duration: "50s" },
  { src: cloud1, top: "25%", left: "110%", width: "200px", opacity: 0.12, delay: "-5s", duration: "70s" },
  { src: cloud2, top: "35%", left: "80%", width: "100px", opacity: 0.2, delay: "-25s", duration: "55s" },
  { src: cloud1, top: "45%", left: "95%", width: "160px", opacity: 0.15, delay: "-35s", duration: "65s" },
  { src: cloud2, top: "55%", left: "105%", width: "130px", opacity: 0.18, delay: "-10s", duration: "58s" },
  { src: cloud1, top: "65%", left: "85%", width: "140px", opacity: 0.1, delay: "-40s", duration: "72s" },
  { src: cloud2, top: "75%", left: "100%", width: "110px", opacity: 0.16, delay: "-20s", duration: "62s" },
  { src: cloud1, top: "85%", left: "75%", width: "170px", opacity: 0.12, delay: "-30s", duration: "68s" },
  { src: cloud2, top: "92%", left: "115%", width: "90px", opacity: 0.2, delay: "-8s", duration: "52s" },
];

const FloatingClouds = () => {
  return (
    <div className="fixed inset-0 pointer-events-none overflow-hidden z-0" aria-hidden="true">
      {clouds.map((cloud, i) => (
        <img
          key={i}
          src={cloud.src}
          alt=""
          className="absolute animate-cloud-drift"
          style={{
            top: cloud.top,
            left: cloud.left,
            width: cloud.width,
            opacity: cloud.opacity,
            animationDelay: cloud.delay,
            animationDuration: cloud.duration,
          }}
        />
      ))}
    </div>
  );
};

export default FloatingClouds;
