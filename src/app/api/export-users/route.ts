import { NextRequest, NextResponse } from "next/server";

interface ThinkificUser {
  id: number;
  email: string;
  first_name: string;
  last_name: string;
  created_at: string;
  last_sign_in_at: string | null;
  roles: string[];
}

interface ThinkificPagination {
  current_page: number;
  next_page: number | null;
  prev_page: number | null;
  total_items: number;
  total_pages: number;
}

interface ThinkificResponse {
  items: ThinkificUser[];
  meta: {
    pagination: ThinkificPagination;
  };
}

async function fetchThinkificUsers(
  subdomain: string,
  apiKey: string,
  page: number
): Promise<ThinkificResponse> {
  const url = `https://api.thinkific.com/api/public/v1/users?page=${page}&limit=250`;

  const response = await fetch(url, {
    method: "GET",
    headers: {
      "X-Auth-API-Key": apiKey,
      "X-Auth-Subdomain": subdomain,
      "Content-Type": "application/json",
    },
  });

  if (!response.ok) {
    const status = response.status;
    if (status === 401) {
      throw new Error("Invalid API key or subdomain");
    }
    if (status === 403) {
      throw new Error("API access requires Thinkific Pro + Growth plan");
    }
    throw new Error(`Thinkific API error: ${status}`);
  }

  return response.json();
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { subdomain, apiKey } = body;

    if (!subdomain || typeof subdomain !== "string") {
      return NextResponse.json(
        { error: "Subdomain is required" },
        { status: 400 }
      );
    }

    if (!apiKey || typeof apiKey !== "string") {
      return NextResponse.json(
        { error: "API key is required" },
        { status: 400 }
      );
    }

    const allUsers: ThinkificUser[] = [];
    let currentPage = 1;
    let hasNextPage = true;

    while (hasNextPage) {
      const data = await fetchThinkificUsers(subdomain, apiKey, currentPage);

      allUsers.push(...data.items);

      if (data.meta.pagination.next_page) {
        currentPage = data.meta.pagination.next_page;
      } else {
        hasNextPage = false;
      }
    }

    return NextResponse.json({
      users: allUsers,
      total: allUsers.length,
    });
  } catch (error) {
    if (error instanceof Error) {
      if (error.message.includes("Invalid API key")) {
        return NextResponse.json({ error: error.message }, { status: 401 });
      }
      if (error.message.includes("API access requires")) {
        return NextResponse.json({ error: error.message }, { status: 403 });
      }
      if (
        error.message.includes("fetch") ||
        error.message.includes("network")
      ) {
        return NextResponse.json(
          { error: "Could not connect to Thinkific" },
          { status: 502 }
        );
      }
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    return NextResponse.json(
      { error: "An unexpected error occurred" },
      { status: 500 }
    );
  }
}
