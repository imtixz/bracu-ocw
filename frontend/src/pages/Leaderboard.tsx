import React, { useState, useEffect } from "react";
import { usersService, LeaderboardUser } from "../services/users";

const Leaderboard: React.FC = () => {
  const [users, setUsers] = useState<LeaderboardUser[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadLeaderboard();
  }, []);

  const loadLeaderboard = async () => {
    try {
      setLoading(true);
      const leaderboardData = await usersService.getLeaderboard({ limit: 50 });
      setUsers(leaderboardData);
    } catch (error) {
      console.error("Error loading leaderboard:", error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-white font-mono">
        <div className="flex items-center justify-center py-16">
          <div className="text-2xl font-bold uppercase tracking-wider">
            Loading leaderboard...
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-white font-mono">
      <div className="max-w-4xl mx-auto px-6 py-8">
        <div className="border-4 border-black p-8 mb-8 shadow-[8px_8px_0px_0px_black]">
          <h1 className="text-4xl font-bold uppercase tracking-wider mb-2">
            Leaderboard
          </h1>
          <p className="text-lg">Top contributors ranked by points earned</p>
        </div>

        <div className="border-2 border-black shadow-[4px_4px_0px_0px_black]">
          <div className="p-6 border-b-2 border-black bg-black text-white">
            <h2 className="text-lg font-bold uppercase tracking-wider">
              Top Contributors
            </h2>
            <p className="text-sm uppercase tracking-wider opacity-80">
              Users earn 10 points per material upload
            </p>
          </div>

          {users.length === 0 ? (
            <div className="p-12 text-center">
              <div className="w-24 h-24 border-4 border-black mx-auto mb-6 flex items-center justify-center">
                <div className="w-12 h-16 border-2 border-black bg-black"></div>
              </div>
              <p className="text-2xl font-bold uppercase tracking-wider mb-4">
                No contributors yet
              </p>
              <p className="text-sm uppercase tracking-wider">
                Be the first to upload materials and earn points!
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full border-collapse">
                <thead>
                  <tr>
                    <th className="text-left p-4 text-xs font-bold uppercase tracking-wider border-b-2 border-black bg-black text-white">
                      Rank
                    </th>
                    <th className="text-left p-4 text-xs font-bold uppercase tracking-wider border-b-2 border-black bg-black text-white">
                      User
                    </th>
                    <th className="text-left p-4 text-xs font-bold uppercase tracking-wider border-b-2 border-black bg-black text-white">
                      Score
                    </th>
                    <th className="text-left p-4 text-xs font-bold uppercase tracking-wider border-b-2 border-black bg-black text-white">
                      Uploads
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {users.map((user, index) => (
                    <tr
                      key={user.id}
                      className="border-b border-black even:bg-gray-100"
                    >
                      <td className="p-4">
                        <div className="flex items-center">
                          <span
                            className={`border-2 border-black px-3 py-2 text-sm font-bold uppercase tracking-wider ${
                              index === 0
                                ? "bg-black text-white"
                                : index === 1
                                ? "bg-gray-800 text-white"
                                : index === 2
                                ? "bg-gray-600 text-white"
                                : "bg-white text-black"
                            }`}
                          >
                            #{index + 1}
                          </span>
                        </div>
                      </td>
                      <td className="p-4">
                        <div className="font-bold text-lg">
                          {user.email.split("@")[0]}
                        </div>
                        <div className="text-xs opacity-70 tracking-wider">
                          {user.email}
                        </div>
                      </td>
                      <td className="p-4">
                        <span className="text-2xl font-bold">{user.score}</span>
                        <span className="text-xs ml-2 uppercase tracking-wider">
                          pts
                        </span>
                      </td>
                      <td className="p-4 font-bold">{user.uploadCount}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Leaderboard;
